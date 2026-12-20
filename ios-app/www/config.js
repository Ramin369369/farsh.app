// Farsh iPhone app settings. Fill these in before building (see SETUP-GUIDE.md).
window.FARSH_CONFIG = {
  // The address of your identify server, ending in /identify
  apiUrl: "https://farsh-identify.YOUR-SUBDOMAIN.workers.dev/identify",
  // Must match APP_TOKEN on the server. It keeps casual misuse out; it is not a strong secret.
  appToken: "CHANGE-ME-LONG-RANDOM-STRING",
  // Your privacy policy web page (required by Apple)
  privacyUrl: "https://YOUR-SITE/farsh-privacy.html",
  // In-app purchase product ids. They must match App Store Connect and PRODUCTS in server/wrangler.toml.
  products: ["com.CHANGEME.farsh.identify5", "com.CHANGEME.farsh.identify20"]
};
