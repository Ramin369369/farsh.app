# Farsh

A Persian rug identification and encyclopaedia app: photo identification with Claude, a map of Iran's weaving places, a pattern library, a design studio, "how it's made" scenes, a timeline, and English/Farsi switching.

## What's in here

| Folder | What it is |
|---|---|
| `web/` | The web app (the claude.ai artifact version). Open `web/index.html`; the scripts it loads sit beside it. |
| `site/` | What turns `web/` into the public website: home page, Identify page, Farsi text for both, and `build.mjs`. |
| `ios-app/` | The iPhone / App Store version, built with Capacitor. See [`ios-app/SETUP-GUIDE.md`](ios-app/SETUP-GUIDE.md) for the full step-by-step launch guide. |
| `ios-app/www/` | The web app files bundled into the iPhone app, plus `config.js` (server address, product ids) and `native.js` (consent, credits and in-app purchase UI). |
| `ios-app/ios/` | The Xcode project. |
| `ios-app/server/` | The Identify server: a Cloudflare Worker with a D1 database that holds credits, checks App Store purchases and calls Claude. |
| `ios-app/docs/` | The privacy policy page. |
| `screenshots/` | Screenshots and previews of the app. |

## Main web files

- `index.html`: the app shell, identifier and encyclopaedia
- `data.js`: weaving places and their structural profiles
- `draw.js`: SVG rug drawings, knot diagrams and motifs
- `atlas.js`: the rug map of Iran
- `patterns.js`, `studio.js`, `howmade.js`, `timeline.js`, `sound.js`: the other sections
- `i18n.js`, `fa.js`: the English/Farsi switch and the Farsi text

## The website

Every change to `main` that touches `web/` or `site/` is built and published to GitHub Pages by `.github/workflows/website.yml`. To see it on your own computer:

```
node site/build.mjs
npx serve dist
```

One-time setup:

1. In the repository, go to **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Run the **Website** workflow from the **Actions** tab (or merge a change). The site goes live at `https://ramin369369.github.io/farsh.app/`.

Using farsh369.com, once you own it:

1. In **Settings > Pages**, enter `farsh369.com` under **Custom domain** and save. Do this before the DNS step.
2. Where you bought the domain, add four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and a `CNAME` record for `www` pointing to `ramin369369.github.io`.
3. When GitHub shows the domain as ready, tick **Enforce HTTPS**. If the site was already live before you added the domain, run the **Website** workflow once more so link previews use the new address.

Photo identification needs Claude, so the website links to the claude.ai version for it. Everything else runs in the visitor's browser.

## Secrets

No keys are stored in this repository. The server's secrets (`ANTHROPIC_API_KEY`, `APP_TOKEN`, `APPLE_ISSUER_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`) are set with `npx wrangler secret put NAME`, as the setup guide explains. Placeholders such as `com.CHANGEME.farsh`, `PASTE-DATABASE-ID-HERE` and `CHANGE-ME-LONG-RANDOM-STRING` are filled in before building. Keep `.p8` key files and `.dev.vars` out of git (the `.gitignore` already does).

## Editing

When you change the web app in `web/`, copy the changed files into `ios-app/www/` and run `npx cap sync ios` inside `ios-app/` so the iPhone app picks them up.
