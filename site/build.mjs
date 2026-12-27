// Builds the public website into dist/ from the app in web/ plus the website-only files in site/.
//   node site/build.mjs
// Needs Node only, no packages. All links are relative, so the site works at a domain root or in a subfolder.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The site's address, for link previews and search engines. The deploy passes in the real one from GitHub Pages.
const SITE_URL = (process.env.SITE_URL || 'https://farsh369.com').replace(/^http:/, 'https:').replace(/\/*$/, '/');
const CLAUDE_URL = 'https://claude.ai/artifact/G6dxpmJKDNLKnT7jhn6ucA'; // where photo identification runs
const TITLE = 'Farsh369: a guide to Persian rugs';
const DESC = 'Explore 117 weaving cities, villages and tribes of Iran on a rug map, learn to read knots and motifs, and find out where your Persian rug was made. In English and Farsi.';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), dist = join(root, 'dist');
const read = f => readFileSync(join(here, f), 'utf8');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const f of ['data', 'fa', 'i18n', 'draw', 'atlas', 'patterns', 'studio', 'timeline', 'howmade', 'sound']) cpSync(join(root, 'web', f + '.js'), join(dist, f + '.js'));
cpSync(join(root, 'web/logo.jpg'), join(dist, 'logo.jpg'));
cpSync(join(root, 'ios-app/www/fonts'), join(dist, 'fonts'), { recursive: true });
cpSync(join(here, 'static'), dist, { recursive: true });
for (const f of ['site.css', 'site.js']) cpSync(join(here, f), join(dist, f));

// The website's own Farsi text joins the app's dictionary
writeFileSync(join(dist, 'fa.js'), `${readFileSync(join(root, 'web/fa.js'), 'utf8')}\nObject.assign(window.FARSH_FA.ui,${JSON.stringify(JSON.parse(read('fa.json')))});\n`);

let html = readFileSync(join(root, 'web/index.html'), 'utf8');
// Each replacement must match exactly once, so a change in web/index.html can't silently break the site
const swap = (from, to) => {
  const n = html.split(from).length - 1;
  if (n !== 1) throw new Error(`Expected one match in web/index.html, found ${n}: ${from}`);
  html = html.replace(from, () => to);
};
const cut = (start, end, to) => {
  const a = html.indexOf(start), b = html.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error(`Not found in web/index.html: ${start}`);
  html = html.slice(0, a) + to + html.slice(b + end.length);
};

cut('<title>', '</title>', `<title>${TITLE}</title>`);
cut('<meta name="claude:search"', '">', `<meta name="description" content="${DESC}">
<link rel="canonical" href="${SITE_URL}">
<meta property="og:type" content="website">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="${SITE_URL}">
<meta property="og:image" content="${SITE_URL}preview.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="icon-192.png">`);
cut('<link rel="preconnect"', '>', '');
cut('<link href="https://fonts.googleapis.com', '>', '<link href="fonts/fonts.css" rel="stylesheet">');
swap('</head>', `<link href="site.css" rel="stylesheet">\n<script>window.FARSH_SITE=${JSON.stringify({ claudeUrl: CLAUDE_URL })}</script>\n</head>`);
swap('<a class="logo" href="#identify"', '<a class="logo" href="#home"');
swap('<main>', `<main>\n${read('home.html')}`);
swap('<section id="v-identify" class="band"><div class="wrap idgrid">', `<section id="v-identify" class="band"><div class="wrap">\n${read('identify.html')}</div><div class="wrap idgrid">`);
swap('<script src="sound.js"></script>', '<script src="sound.js"></script>\n<script src="site.js"></script>');

writeFileSync(join(dist, 'index.html'), html);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}</loc></url></urlset>\n`);
console.log('Built dist/');
