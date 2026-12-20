// Farsh native bridge: in the iPhone app there is no claude.ai host, so photo identification goes
// through your own server, after the user has agreed to share photos with Anthropic's Claude.
(() => {
  const CFG = window.FARSH_CONFIG || {};
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (!isNative) return;
  document.documentElement.classList.add('native');

  // ---- consent (App Review Guideline 5.1.2(i): ask before sending personal data to a third-party AI)
  const KEY = 'farsh.aiConsent.v1';
  const hasConsent = () => { try { return localStorage.getItem(KEY) === 'yes'; } catch { return false; } };
  const setConsent = v => { try { v ? localStorage.setItem(KEY, 'yes') : localStorage.removeItem(KEY); } catch {} renderToggle(); };
  const askConsent = () => new Promise(res => {
    const d = document.createElement('dialog');
    d.className = 'consent';
    d.innerHTML = `<h2>Share photos with Claude?</h2>
      <p>To identify a rug, Farsh sends the photos you add, and anything you type about the rug, to <b>Claude</b>, an AI model made by <b>Anthropic</b>, through the Farsh server.</p>
      <p>They are used only to produce your result. Farsh does not keep your photos, and they are not used for advertising.</p>
      <p>You can turn this off any time on the Identify page. Everything else in the app works without it.</p>
      <p><a href="${CFG.privacyUrl || '#'}" target="_blank" rel="noopener">Privacy policy</a></p>
      <div class="row"><button class="btn" data-a="no">Not now</button><button class="btn pri" data-a="yes">Allow</button></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const ok = b.dataset.a === 'yes'; setConsent(ok); d.close(); d.remove(); res(ok); });
    d.addEventListener('cancel', e => { e.preventDefault(); });
    d.showModal();
  });

  // ---- credits: Identify is paid with in-app purchases. The server keeps the balance and checks every purchase with Apple.
  const BASE = String(CFG.apiUrl || '').replace(/\/identify\/?$/, '');
  const Store = () => window.Capacitor.Plugins.FarshStore;
  let account = null, credits = null, dailyLeft = null, ticket = null, owner = false;
  const fail = code => { const e = new Error(code); e.code = code; return e; };
  const api = async (path, body, signal) => {
    let r;
    try {
      r = await fetch(BASE + path, { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-app-token': CFG.appToken || '' }, body: JSON.stringify({ account, ...body }) });
    } catch (e) { if (e && e.name === 'AbortError') throw fail('cancelled'); throw fail('offline'); }
    const j = await r.json().catch(() => null);
    if (j && typeof j.credits === 'number') { credits = j.credits; owner = !!j.owner; if (typeof j.dailyLeft === 'number') dailyLeft = j.dailyLeft; renderCredits(); }
    if (!r.ok) throw fail((j && j.code) || (r.status === 429 ? 'rate_limited' : 'server_error'));
    return j;
  };
  const getAccount = async () => {
    if (!account) account = (await Store().accountId()).id;
    return account;
  };
  // Add the credits of a paid purchase on the server, then tell Apple it has been delivered.
  const redeem = async transactionId => {
    await getAccount();
    const j = await api('/redeem', { transactionId });
    await Store().finish({ transactionId });
    return j;
  };
  const refresh = async () => {
    try {
      await getAccount();
      await api('/account', {});
      const { transactionIds } = await Store().unfinished();
      for (const id of transactionIds || []) await redeem(id).catch(() => {});
    } catch {}
  };

  // The "buy identifications" sheet
  const openStore = reason => new Promise(async res => {
    const d = document.createElement('dialog');
    d.className = 'consent store';
    const head = reason === 'no_credits' ? '<p><b>You have used all your identifications.</b></p>' : '';
    d.innerHTML = `<h2>Identify credits</h2>${head}
      <p>One credit = one identification (Identify or Refine) or one photo search in the Pattern library. Everything else in Farsh is free.</p>
      <p class="bal">You have <b>${credits ?? '…'}</b> left.</p>
      <div class="packs"><p class="note">Loading prices…</p></div>
      <p class="note msg" role="status"></p>
      <div class="row"><button class="btn" data-a="close">Close</button></div>
      <p class="note acct">Your anonymous account id: <code>${account || '…'}</code> <button class="linkbtn" data-a="copy">Copy</button></p>`;
    document.body.appendChild(d);
    let bought = false;
    const msg = t => { d.querySelector('.msg').textContent = t; };
    const close = () => { d.close(); d.remove(); res(bought); };
    d.addEventListener('cancel', e => { e.preventDefault(); close(); });
    d.addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'close') return close();
      if (b.dataset.a === 'copy') { try { await navigator.clipboard.writeText(account || ''); msg('Account id copied.'); } catch { msg(account || ''); } return; }
      if (b.dataset.a !== 'buy') return;
      d.querySelectorAll('button').forEach(x => (x.disabled = true));
      msg('Opening the App Store…');
      try {
        const r = await Store().purchase({ id: b.dataset.id });
        if (r.status === 'purchased') {
          msg('Adding your credits…');
          await redeem(r.transactionId);
          bought = true;
          d.querySelector('.bal').innerHTML = `You have <b>${credits}</b> left.`;
          msg('Thank you! Your credits are ready.');
          setTimeout(close, 900);
        } else if (r.status === 'pending') msg('Waiting for approval. Your credits will appear once the purchase is approved.');
        else msg('');
      } catch (err) {
        msg(err && err.code === 'offline' ? 'No internet connection. If you were charged, your credits will be added next time the app is online.' : 'The purchase did not go through. You have not been charged for anything that failed.');
      }
      d.querySelectorAll('button').forEach(x => (x.disabled = false));
    });
    d.showModal();
    try {
      const { products } = await Store().products({ ids: CFG.products || [] });
      d.querySelector('.packs').innerHTML = (products || []).length
        ? products.map(p => `<button class="btn pri pack" data-a="buy" data-id="${p.id}"><span>${p.title}</span><b>${p.price}</b></button>`).join('')
        : '<p class="note">The shop is not available right now. Try again later.</p>';
    } catch { d.querySelector('.packs').innerHTML = '<p class="note">The shop is not available right now. Try again later.</p>'; }
  });

  // ---- a stand-in for the claude.ai "sample" capability, with the same json() call shape
  const toB64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
  const sample = {
    limits: async () => ({ images: { maxCount: 5 } }),
    json: async (prompt, opts = {}) => {
      if (!hasConsent() && !(await askConsent())) throw fail('consent_declined');
      if (!CFG.apiUrl || /YOUR-/.test(CFG.apiUrl)) throw fail('not_configured');
      await getAccount();
      const images = await Promise.all((opts.images || []).slice(0, 5).map(async b => ({ media_type: b.type === 'image/png' ? 'image/png' : 'image/jpeg', data: await toB64(b) })));
      const send = () => api('/identify', { prompt, images, ticket }, opts.signal);
      let body;
      try { body = await send(); }
      catch (e) {
        // Out of credits on a new identification: offer the shop, then carry on if they bought some.
        if (e.code !== 'no_credits' || /^You are an expert Persian rug identifier\./.test(prompt)) throw e;
        if (!(await openStore('no_credits'))) throw e;
        body = await send();
      }
      if (body.ticket) ticket = body.ticket;
      if (!body || typeof body.result !== 'object') throw fail('invalid_json');
      return body.result;
    }
  };
  window.claude = { use: async name => (name === 'sample' ? sample : null) };

  // Purchases approved later (Ask to Buy) arrive while the app is open
  try { Store().addListener('transaction', ({ transactionId }) => redeem(transactionId).catch(() => {})); } catch {}

  function renderCredits() {
    const go = document.querySelector('#v-identify .go'); if (!go) return;
    let el = document.getElementById('credits');
    if (!el) { el = document.createElement('p'); el.id = 'credits'; el.className = 'note'; go.after(el); }
    if (owner) { el.innerHTML = 'Owner pass: unlimited Photo AI.'; return; }
    const left = credits == null ? '' : `You have <b>${credits}</b> identification${credits === 1 ? '' : 's'} left${dailyLeft === 0 ? ' (daily limit reached, back tomorrow)' : ''}.`;
    el.innerHTML = `${left} <button class="linkbtn" data-c="buy">Buy more</button>`;
  }
  document.addEventListener('click', e => { if (e.target.closest('#credits [data-c="buy"]')) openStore(); });

  // ---- consent switch under the Identify button
  function renderToggle() {
    const go = document.querySelector('#v-identify .go'); if (!go) return;
    let el = document.getElementById('aiConsent');
    if (!el) { el = document.createElement('p'); el.id = 'aiConsent'; el.className = 'note'; go.after(el); }
    el.innerHTML = hasConsent()
      ? `Photo sharing with Claude (Anthropic) is on. <button class="linkbtn" data-c="off">Turn off</button> · <a href="${CFG.privacyUrl || '#'}" target="_blank" rel="noopener">Privacy</a>`
      : `Photo sharing with Claude (Anthropic) is off. You'll be asked before any photo is sent. <a href="${CFG.privacyUrl || '#'}" target="_blank" rel="noopener">Privacy</a>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('#aiConsent [data-c="off"]'); if (b) setConsent(false); });
  document.addEventListener('DOMContentLoaded', () => { renderToggle(); renderCredits(); if (CFG.apiUrl && !/YOUR-/.test(CFG.apiUrl)) refresh(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && account) refresh(); });

  // ---- saving images (wallpapers): write to the app's cache, then open the iOS share sheet
  window.__farshSave = async (blob, name) => {
    const P = window.Capacitor.Plugins; if (!P.Filesystem || !P.Share) return false;
    const data = await toB64(blob);
    const w = await P.Filesystem.writeFile({ path: name, data, directory: 'CACHE' });
    await P.Share.share({ title: name, files: [w.uri] });
    return true;
  };
})();
