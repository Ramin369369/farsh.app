// Farsh identify server.
// - Holds the Claude API key (the app never sees it) and asks Claude about rug photos.
// - Keeps each user's paid "identification credits" (bought with Apple in-app purchases).
// - Enforces limits: per-user daily cap, a monthly cap for the whole app, and a per-address rate limit.
// Photos are passed through to Claude and never stored.
import Anthropic from "@anthropic-ai/sdk";

interface Env {
  ANTHROPIC_API_KEY: string;
  APP_TOKEN: string;
  APPLE_ISSUER_ID: string; // App Store Connect > Users and Access > Integrations > In-App Purchase
  APPLE_KEY_ID: string;
  APPLE_PRIVATE_KEY: string; // contents of the .p8 file
  BUNDLE_ID: string;
  PRODUCTS: string; // JSON: {"product id": credits}
  MODEL: string;
  EFFORT: string;
  FREE_CREDITS: string;
  DAILY_LIMIT: string;
  MONTHLY_LIMIT: string;
  OWNER_ACCOUNTS?: string; // comma-separated account ids with unlimited free use (you)
  DB: D1Database;
  LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

type ImageIn = { media_type: "image/jpeg" | "image/png"; data: string };

// Only the app's own prompts are accepted, so the server can't be used as a general chatbot.
// A "start" prompt begins a new paid use (1 credit). A "follow" prompt is step 2 of the same
// identification and needs the ticket that step 1 returned.
const START_PROMPTS = ["You are an expert examiner of hand-made rugs.", "You are an expert in Persian rug design."];
const FOLLOW_PROMPTS = ["You are an expert Persian rug identifier."];
const MAX_PROMPT_CHARS = 30_000;
const MAX_IMAGES = 5;
const MAX_IMAGE_B64 = 2_800_000; // about 2 MB per photo; the app sends ~1600 px JPEGs
const TICKET_MINUTES = 15;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type, x-app-token",
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...CORS } });

const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) ? Number(v) : d);
const today = () => new Date().toISOString().slice(0, 10);
const month = () => new Date().toISOString().slice(0, 7);

// Pull the JSON object out of Claude's text reply.
function parseJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("no json");
  return JSON.parse(text.slice(start, end + 1));
}

// ---------- accounts and credits (Cloudflare D1, see schema.sql)

const isOwner = (env: Env, id: string) => (env.OWNER_ACCOUNTS || "").toLowerCase().split(/[\s,]+/).includes(id);

async function getAccount(env: Env, id: string) {
  await env.DB.prepare("INSERT OR IGNORE INTO accounts (id, credits, created) VALUES (?, ?, ?)")
    .bind(id, num(env.FREE_CREDITS, 2), Date.now())
    .run();
  const row = await env.DB.prepare("SELECT credits FROM accounts WHERE id = ?").bind(id).first<{ credits: number }>();
  const used = await env.DB.prepare("SELECT n FROM usage WHERE account = ? AND day = ?").bind(id, today()).first<{ n: number }>();
  const daily = num(env.DAILY_LIMIT, 10);
  if (isOwner(env, id)) return { credits: row?.credits ?? 0, owner: true, dailyLimit: daily, dailyLeft: daily };
  return { credits: row?.credits ?? 0, dailyLimit: daily, dailyLeft: Math.max(0, daily - (used?.n ?? 0)) };
}

// Take one credit for a new identification. Returns an error code, or null when charged.
async function charge(env: Env, id: string): Promise<string | null> {
  await getAccount(env, id);
  const day = await env.DB.prepare(
    "INSERT INTO usage (account, day, n) VALUES (?, ?, 1) ON CONFLICT(account, day) DO UPDATE SET n = n + 1 RETURNING n",
  ).bind(id, today()).first<{ n: number }>();
  if ((day?.n ?? 0) > num(env.DAILY_LIMIT, 10)) {
    await env.DB.prepare("UPDATE usage SET n = n - 1 WHERE account = ? AND day = ?").bind(id, today()).run();
    return "daily_limit";
  }
  const all = await env.DB.prepare(
    "INSERT INTO budget (month, n) VALUES (?, 1) ON CONFLICT(month) DO UPDATE SET n = n + 1 RETURNING n",
  ).bind(month()).first<{ n: number }>();
  if ((all?.n ?? 0) > num(env.MONTHLY_LIMIT, 1500)) {
    await env.DB.batch([
      env.DB.prepare("UPDATE usage SET n = n - 1 WHERE account = ? AND day = ?").bind(id, today()),
      env.DB.prepare("UPDATE budget SET n = n - 1 WHERE month = ?").bind(month()),
    ]);
    return "paused";
  }
  const res = await env.DB.prepare("UPDATE accounts SET credits = credits - 1 WHERE id = ? AND credits > 0").bind(id).run();
  if (!res.meta.changes) {
    await env.DB.batch([
      env.DB.prepare("UPDATE usage SET n = n - 1 WHERE account = ? AND day = ?").bind(id, today()),
      env.DB.prepare("UPDATE budget SET n = n - 1 WHERE month = ?").bind(month()),
    ]);
    return "no_credits";
  }
  return null;
}

// Give the credit back when Claude could not answer.
async function refund(env: Env, id: string) {
  await env.DB.batch([
    env.DB.prepare("UPDATE accounts SET credits = credits + 1 WHERE id = ?").bind(id),
    env.DB.prepare("UPDATE usage SET n = n - 1 WHERE account = ? AND day = ? AND n > 0").bind(id, today()),
    env.DB.prepare("UPDATE budget SET n = n - 1 WHERE month = ? AND n > 0").bind(month()),
  ]);
}

async function newTicket(env: Env, id: string) {
  const t = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO tickets (id, account, expires, uses) VALUES (?, ?, ?, 2)")
    .bind(t, id, Date.now() + TICKET_MINUTES * 60_000)
    .run();
  return t;
}

async function useTicket(env: Env, id: string, ticket: string) {
  const res = await env.DB.prepare("UPDATE tickets SET uses = uses - 1 WHERE id = ? AND account = ? AND uses > 0 AND expires > ?")
    .bind(ticket, id, Date.now())
    .run();
  return res.meta.changes > 0;
}

// ---------- Apple in-app purchases (App Store Server API)

const b64url = (bytes: ArrayBuffer | Uint8Array | string) => {
  const u = typeof bytes === "string" ? new TextEncoder().encode(bytes) : new Uint8Array(bytes);
  let s = "";
  for (const c of u) s += String.fromCharCode(c);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function appleToken(env: Env) {
  const pem = env.APPLE_PRIVATE_KEY.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "ES256", kid: env.APPLE_KEY_ID, typ: "JWT" }));
  const body = b64url(JSON.stringify({ iss: env.APPLE_ISSUER_ID, iat: now, exp: now + 900, aud: "appstoreconnect-v1", bid: env.BUNDLE_ID }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(`${head}.${body}`));
  return `${head}.${body}.${b64url(sig)}`;
}

type AppleTx = { transactionId: string; bundleId: string; productId: string; appAccountToken?: string; revocationDate?: number; quantity?: number };

// Ask Apple directly about a transaction. The answer comes straight from Apple's server over HTTPS,
// so it can be trusted without checking the certificate chain inside it.
async function fetchTransaction(env: Env, txId: string): Promise<AppleTx | null> {
  const jwt = await appleToken(env);
  for (const host of ["api.storekit.itunes.apple.com", "api.storekit-sandbox.itunes.apple.com"]) {
    const r = await fetch(`https://${host}/inApps/v1/transactions/${encodeURIComponent(txId)}`, { headers: { authorization: `Bearer ${jwt}` } });
    if (r.status === 404) continue; // not in production: try the sandbox (TestFlight and review builds)
    if (!r.ok) throw new Error(`apple ${r.status}`);
    const { signedTransactionInfo } = (await r.json()) as { signedTransactionInfo: string };
    const payload = signedTransactionInfo.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload), (c) => c.charCodeAt(0)))) as AppleTx;
  }
  return null;
}

async function redeem(env: Env, account: string, txId: string) {
  const products = JSON.parse(env.PRODUCTS || "{}") as Record<string, number>;
  const tx = await fetchTransaction(env, txId);
  if (!tx || tx.bundleId !== env.BUNDLE_ID || !(tx.productId in products) || tx.revocationDate) return { code: "purchase_invalid" };
  if (tx.appAccountToken && tx.appAccountToken.toLowerCase() !== account) return { code: "purchase_invalid" };
  const credits = products[tx.productId] * (tx.quantity || 1);
  await getAccount(env, account);
  // The transaction id is the primary key, so a purchase can only ever be counted once.
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO purchases (tx_id, account, product, credits, at) VALUES (?, ?, ?, ?, ?)")
    .bind(String(tx.transactionId), account, tx.productId, credits, Date.now())
    .run();
  if (ins.meta.changes) await env.DB.prepare("UPDATE accounts SET credits = credits + ? WHERE id = ?").bind(credits, account).run();
  return { added: ins.meta.changes ? credits : 0 };
}

// ---------- Claude

async function askClaude(env: Env, prompt: string, images: ImageIn[]): Promise<{ status: number; body: unknown }> {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const response = await client.beta.messages.create({
      model: env.MODEL || "claude-sonnet-5-5",
      max_tokens: 16000,
      output_config: { effort: (env.EFFORT || "medium") as "low" | "medium" | "high" },
      // If Claude declines for safety reasons, Anthropic retries on a suitable model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      messages: [
        {
          role: "user",
          content: [
            ...images.map((im) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: im.media_type, data: im.data },
            })),
            { type: "text" as const, text: prompt },
          ],
        },
      ],
    });
    if (response.stop_reason === "refusal") return { status: 422, body: { code: "refused" } };
    const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    try {
      return { status: 200, body: { result: parseJson(text) } };
    } catch {
      return { status: 502, body: { code: "invalid_json" } };
    }
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return { status: 429, body: { code: "rate_limited" } };
    if (err instanceof Anthropic.BadRequestError) return { status: 400, body: { code: "image_rejected" } };
    return { status: 502, body: { code: "server_error" } };
  }
}

// ---------- routes

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const path = new URL(request.url).pathname;
    if (request.method !== "POST" || !["/account", "/redeem", "/identify"].includes(path)) return reply(404, { code: "not_found" });
    if (!env.APP_TOKEN || request.headers.get("x-app-token") !== env.APP_TOKEN) return reply(401, { code: "not_granted" });

    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return reply(429, { code: "rate_limited" });

    let body: { account?: unknown; ticket?: unknown; transactionId?: unknown; prompt?: unknown; images?: unknown };
    try {
      body = await request.json();
    } catch {
      return reply(400, { code: "bad_request" });
    }
    const account = typeof body.account === "string" ? body.account.toLowerCase() : "";
    if (!UUID_RE.test(account)) return reply(400, { code: "bad_request" });

    if (path === "/account") return reply(200, await getAccount(env, account));

    if (path === "/redeem") {
      const txId = typeof body.transactionId === "string" && /^\d{1,30}$/.test(body.transactionId) ? body.transactionId : "";
      if (!txId) return reply(400, { code: "bad_request" });
      try {
        const r = await redeem(env, account, txId);
        if ("code" in r) return reply(400, r);
        return reply(200, { ...r, ...(await getAccount(env, account)) });
      } catch {
        return reply(502, { code: "server_error" });
      }
    }

    // /identify
    const prompt = typeof body.prompt === "string" ? body.prompt : "";
    const images = Array.isArray(body.images) ? (body.images as ImageIn[]) : [];
    const isStart = START_PROMPTS.some((s) => prompt.startsWith(s));
    const isFollow = FOLLOW_PROMPTS.some((s) => prompt.startsWith(s));
    if (!prompt || prompt.length > MAX_PROMPT_CHARS || (!isStart && !isFollow)) return reply(400, { code: "bad_request" });
    if (images.length < 1 || images.length > MAX_IMAGES) return reply(400, { code: "bad_request" });
    for (const im of images) {
      if (!im || (im.media_type !== "image/jpeg" && im.media_type !== "image/png") || typeof im.data !== "string" || im.data.length > MAX_IMAGE_B64)
        return reply(400, { code: "image_rejected" });
    }

    let ticket: string | undefined;
    const owner = isOwner(env, account);
    if (isStart && owner) {
      ticket = await newTicket(env, account); // owner pass: no credit, no limits
    } else if (isStart) {
      const code = await charge(env, account);
      if (code) return reply(402, { code, ...(await getAccount(env, account)) });
      ticket = await newTicket(env, account);
    } else {
      const t = typeof body.ticket === "string" ? body.ticket : "";
      if (!t || !(await useTicket(env, account, t))) return reply(402, { code: "no_credits", ...(await getAccount(env, account)) });
    }

    const out = await askClaude(env, prompt, images);
    if (out.status !== 200 && isStart && !owner) {
      await refund(env, account);
      ticket = undefined;
    }
    if (out.status !== 200) return reply(out.status, out.body);
    const acct = await getAccount(env, account);
    return reply(200, { ...(out.body as object), ticket, credits: acct.credits, dailyLeft: acct.dailyLeft, owner: acct.owner });
  },
};
