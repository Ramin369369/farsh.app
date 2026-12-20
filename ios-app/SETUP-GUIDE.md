# Farsh on the App Store: step-by-step guide

This folder holds everything needed to ship Farsh as an iPhone and iPad app.

| Folder | What it is |
|---|---|
| `www/` | The app itself: the same pages as the web version, fonts bundled offline, plus `config.js` (your settings) and `native.js` (AI consent, credits and the shop). |
| `ios/` | The ready Xcode project. It includes the app icon, splash screen, camera and photo permission texts, and the in-app purchase code (in `App/CapacitorView.swift`). |
| `server/` | A small server that holds your Anthropic API key, keeps each user's credits, checks purchases with Apple and enforces the limits. |
| `docs/farsh-privacy.html` | A privacy policy template you fill in and put online. |

## How Identify works in the iPhone app

Identify uses Claude to look at the photos (the same identifier as the web version). Photo AI works like this:

- **It's paid with credits.** One credit pays for one Photo AI identification (Identify or Refine) or one photo search in the Pattern library. Everything else in the app is free.
- **New users get 2 free credits**, so they can try it before paying. Apple's reviewer can also try it this way.
- **Credits are sold as in-app purchases.** Two packs are set up: 5 credits and 20 credits. You choose the prices in App Store Connect.
- **There are limits on usage:**
  - Each user can do at most **10 identifications a day**.
  - The whole app can do at most **1,500 identifications a month**. After that, Identify pauses until the next month, and users keep their credits.
  - Each phone can make at most 6 requests a minute.
- **To change these numbers,** edit `[vars]` in `server/wrangler.toml` and run `npm run deploy` again.
- **It uses the cheaper model,** Claude Sonnet 5.5 at medium effort. My estimate is about **6 to 15 US cents per identification**; the Anthropic console shows the real cost.
  - To switch back to the strongest model, set `MODEL = "claude-opus-5-5"` and `EFFORT = "high"` in `wrangler.toml`.
- **Purchases are checked with Apple.** The server asks Apple about every purchase before adding credits, and each purchase is counted only once. A refunded purchase is rejected.
- **Credits survive reinstalling.** They are linked to an anonymous id that the app keeps in the iPhone's Keychain.
- **Failed identifications are refunded automatically.** If Claude fails, the credit goes back.
- **You get an owner pass: unlimited Photo AI with no credits and no limits.** Your API key still pays Claude for your own uses. To set it up:
  1. Install the app on your phone.
  2. Open Identify, switch to Photo AI, tap **Buy more**, and copy the "anonymous account id" at the bottom of the shop.
  3. In `server/wrangler.toml`, paste it into `OWNER_ACCOUNTS = "..."` and run `npm run deploy`.
  4. The app then shows "Owner pass: unlimited Photo AI".
- **The claude.ai web version** is free for you and its visitors either way. It runs on each viewer's own Claude account.

**Why a server?** An App Store app has no Claude sign-in, so Identify runs on your Anthropic API key, and the key must never be inside the app. The server keeps the key secret. It is also the only safe place to keep credit balances: anything stored only on the phone could be edited.

---

## Part 0: What you need

1. **A Mac** with **Xcode 26 or newer** from the Mac App Store. Since April 2026 Apple only accepts apps built with the iOS 26 SDK.
2. **An Apple Developer Program membership** ($99 per year). You already have one.
3. **The Paid Applications agreement** must be active, because in-app purchases count as paid.
   - Check in App Store Connect, under **Business**.
   - If it isn't active, accept it and fill in your bank and tax details. Approval can take a day or two, so do this first.
4. **Node.js 24 or newer** from nodejs.org.
5. **A Cloudflare account** (free) at dash.cloudflare.com.
6. **An Anthropic API account** at console.anthropic.com, with a payment method.
7. **A 1024 × 1024 px version of your logo** (PNG, no transparency).

---

## Part 1: Choose the app's ID and create it in App Store Connect (about 20 minutes)

1. **Choose a bundle ID.** This is a reverse-domain name, for example `com.yourname.farsh`.
   - It must be **different from your other app's** bundle ID.
   - Replace `com.CHANGEME.farsh` with it in all three places:
     - `capacitor.config.json` (`appId`)
     - `server/wrangler.toml` (`BUNDLE_ID` and the two `PRODUCTS` ids)
     - `www/config.js` (the two `products` ids)
2. **Register the ID.** At developer.apple.com, go to **Certificates, IDs & Profiles**, then **Identifiers**, then **+**, then **App IDs**, then **App**.
   - Enter the bundle ID.
   - In-App Purchase is switched on by default.
3. **Create the app record.** In App Store Connect, go to **Apps**, then **+**, then **New App**.
   - Choose iOS, the name **Farsh**, your language, the bundle ID and an SKU such as `farsh-001`.
4. **Create the two credit packs.** In the app, go to **Monetization**, then **In-App Purchases**, then **+**, and choose **Consumable** each time.

   | Reference name | Product ID | Suggested price |
   |---|---|---|
   | 5 identifications | `com.yourname.farsh.identify5` | £2.99 / $2.99 |
   | 20 identifications | `com.yourname.farsh.identify20` | £7.99 / $7.99 |

   - Use your own bundle ID in place of `com.yourname.farsh`.
   - For each pack, add a display name ("5 identifications") and a short description ("Identify 5 rugs from photos").
   - Add a review screenshot of the shop sheet (you'll have one after Part 4) and a price.
   - Apple keeps 15% (Small Business Program) or 30%. At these prices, each credit brings in more than it costs you.
5. **Create an In-App Purchase key** so your server can check purchases with Apple. Go to **Users and Access**, then **Integrations**, then **In-App Purchase**, then **Generate**.
   - Download the `.p8` file. You can download it only once, so keep it safe.
   - Note the **Key ID** and the **Issuer ID** shown on that page.

## Part 2: Set up the server (about 20 minutes)

1. **Get an Anthropic API key.** In console.anthropic.com, go to **API Keys**, then **Create Key**.
   - Under **Limits**, set a monthly spend limit (for example $50). This is your last safety net.
2. **Make an app token.** In Terminal, run `openssl rand -hex 32` and copy the result.
3. **Install and sign in.** In Terminal:
   ```
   cd path/to/farsh-ios/server
   npm install
   npx wrangler login
   ```
4. **Create the database.** It holds the credits.
   ```
   npx wrangler d1 create farsh
   ```
   - Copy the `database_id` it prints into `wrangler.toml` (replace `PASTE-DATABASE-ID-HERE`).
   - Then run:
   ```
   npx wrangler d1 execute farsh --remote --file=schema.sql
   ```
5. **Deploy, then add the secrets.** Run `npm run deploy` first. Then run each line below and paste the value when asked:
   ```
   npm run deploy
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler secret put APP_TOKEN
   npx wrangler secret put APPLE_ISSUER_ID
   npx wrangler secret put APPLE_KEY_ID
   npx wrangler secret put APPLE_PRIVATE_KEY
   ```
   - `APP_TOKEN` is the token from step 2.
   - `APPLE_ISSUER_ID` and `APPLE_KEY_ID` come from Part 1, step 5.
   - For `APPLE_PRIVATE_KEY`, paste the whole contents of the `.p8` file, including the BEGIN and END lines.
   - The deploy prints your server's address, like `https://farsh-identify.yourname.workers.dev`.
6. **Fill in `www/config.js`:**
   ```js
   apiUrl: "https://farsh-identify.yourname.workers.dev/identify",
   appToken: "the token from step 2",
   privacyUrl: "https://your-site/farsh-privacy.html",
   products: ["com.yourname.farsh.identify5", "com.yourname.farsh.identify20"]
   ```

## Part 3: Put the privacy policy online (about 10 minutes)

1. Open `docs/farsh-privacy.html` and replace everything in [square brackets].
2. Host it publicly. One option is Cloudflare Pages: go to **Workers & Pages**, then **Create**, then **Pages**, then **Upload assets**. GitHub Pages also works.
3. Put its URL in `privacyUrl` in `www/config.js`. You'll paste it into App Store Connect too.

## Part 4: Build and test on your iPhone (about 30 minutes)

1. **Replace the icon.** Put your 1024 px logo at `assets/icon.png`, then run `npm run assets`. Or drag it into `App > Assets.xcassets > AppIcon` in Xcode.
2. **Open the project.** In Terminal:
   ```
   cd path/to/farsh-ios
   npm install
   npx cap sync ios
   npx cap open ios
   ```
   - Run `npx cap sync ios` again **every time** you change anything in `www/`.
3. **Set up signing.** In Xcode, click **App** (the blue icon), then the **App** target, then **Signing & Capabilities**.
   - Tick **Automatically manage signing** and choose your **Team**.
   - Check that the Bundle Identifier matches.
   - If **In-App Purchase** isn't listed, click **+ Capability** and add it.
4. **Create a Sandbox tester** so you can test purchases without paying.
   - In App Store Connect, go to **Users and Access**, then **Sandbox**, then **Test Accounts**, then **+**.
   - Then, on your iPhone, go to **Settings**, then **Developer** (or **App Store**), then **Sandbox Account**, and sign in with it.
5. **Run it on your phone.** Plug in your iPhone, pick it in Xcode and press **▶**. Then check:
   - The encyclopaedia, map and pattern library work with Aeroplane Mode on.
   - Photo AI asks for consent first, then uses your 2 free credits.
   - The third identification opens the shop.
   - Buying a pack with the sandbox account adds the credits and carries on with the identification.
   - The Pattern library photo search uses a credit.
   - The Design studio's Share button works.

## Part 5: Finish the App Store listing (about 30 minutes)

1. **App Information:**
   - Category: **Reference** (secondary: Education).
   - Content rights: you own or have licensed the content.
2. **Pricing:** the app itself is **Free**. Choose the countries.
3. **App Privacy:** paste the privacy URL, then answer:
   - **Photos or Videos** and **Other User Content**: used for App Functionality, not linked to the user, not used for tracking.
   - **Purchases (Purchase History)** and **Identifiers (User ID)**: used for App Functionality, not used for tracking. This is the anonymous credit account.
   - Everything else: not collected.
4. **Version 1.0 page:**
   - **Screenshots:** 6.9" iPhone (1320 × 2868) and 13" iPad (2064 × 2752). Take them in the Simulator with ⌘S.
   - **Description, keywords and support URL.** In the description, say that the encyclopaedia is free and that Identify uses paid credits, with 2 free.
   - **Age rating:** answer the questionnaire. The result should be 4+.
   - **In-App Purchases:** add both packs to this version. They must be submitted together with the app the first time.
   - **App Review Information:** add your contact details, say no sign-in is needed, and paste the notes below.

**Suggested review notes:**
> Farsh is an offline encyclopaedia of Persian rugs (117 weaving places, interactive map, pattern library, weaving animations, design studio). The optional Identify feature lets the user photograph a rug; only after the user agrees in an in-app consent dialog, the photos are sent to Anthropic's Claude AI through our server to suggest the rug's origin. Consent can be withdrawn with "Turn off" under the Identify buttons. Identify uses one credit per identification; every user gets 2 free credits, and more can be bought as consumable in-app purchases (5 or 20 identifications) from the "Buy more" link under the Identify button. No account or sign-in is needed.

## Part 6: Upload and submit

1. In Xcode, choose **Any iOS Device (arm64)**, then go to **Product**, then **Archive**.
2. In the Organizer, choose **Distribute App**, then **App Store Connect**, then **Upload**.
3. After 10 to 30 minutes, the build appears under **TestFlight**. Test once more with TestFlight; purchases there are free sandbox purchases.
4. On the 1.0 page, pick the build, then click **Add for Review**, then **Submit**. Review usually takes 1 to 3 days.

**For later updates:**
- Edit `www/`, then run `npx cap sync ios`.
- Raise the Version or Build number in Xcode.
- Archive, upload and submit again.
- Changing prices or limits needs no app update. Prices are set in App Store Connect; limits in `wrangler.toml`, followed by `npm run deploy`.

---

## Things Apple may push back on, and how this build handles them

- **5.1.2(i): third-party AI.**
  - The app shows a consent dialog that names Claude by Anthropic before any photo is sent.
  - A Turn off option lets the user withdraw.
- **3.1.1: in-app purchase.** Credits are sold only through Apple's in-app purchase, as Apple requires for digital features.
  - The shop says clearly what one credit buys.
  - No restore button is needed for consumables.
- **4.2: minimum functionality.** The app works offline, uses the native camera, photos, Share sheet and StoreKit, and has substantial original content.
- **4.3: duplicates.** Don't submit something very similar to your other app.
- **AI results** are shown as suggestions with confidence levels, not certificates.

## Costs at a glance

| Item | Cost |
|---|---|
| Apple Developer Program | $99 per year (you already pay this) |
| Apple's share of purchases | 15% (Small Business Program) or 30% |
| Cloudflare Workers and D1 database | Free at this size |
| Anthropic API (Claude Sonnet 5.5) | About 6 to 15 US cents per identification (estimate). Capped by the monthly limit and your spend limit. |
| Privacy page hosting | Free |

At the default limits, the most the app can spend on Claude in a month is roughly 1,500 × 15 cents, or about **$225**, and only if 1,500 identifications are made. The free credits are part of that.

## Your other app that is in review

The new app does **not** affect it.
- Apple reviews each app separately.
- You can submit while another submission is in progress.
- Use a different bundle ID and app record, and don't touch the other app's record.

The only shared thing is the developer account. The Paid Applications agreement (Part 0) is account-wide; turning it on doesn't change the other app.

## What was tested and what wasn't

- **Tested here, with stand-ins for Apple and Claude:**
  - The server: free credits, charging one credit per identification, refunds when Claude fails, the daily limit, rejecting purchases from another app or another account, and counting a purchase only once.
  - The app flow in a simulated phone: credits shown, the shop opening at 0 credits, a purchase adding 5 credits, then the identification carrying on, with no errors.
- **Not tested** (it needs a Mac and real accounts):
  - Compiling the Swift purchase code in Xcode.
  - Real App Store sandbox purchases.
  - Real Claude calls.
  - The native Share sheet.

Part 4, step 5 covers all of these. If Xcode shows an error in `CapacitorView.swift`, send it to me and I'll fix it.
