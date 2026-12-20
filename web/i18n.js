// English / Farsi switch. The app is written in English; in Farsi mode every piece of text on screen is
// swapped for its translation (fa.js) as it appears, the layout turns right-to-left and digits become Persian.
// Place and area names inside sentences are filled in from their own translations.
(() => {
  const KEY = 'farsh.lang.v1';
  const R = window.FARSH_REGIONS || [], AR = window.FARSH_AREAS || {};
  let lang = 'en';
  try { lang = localStorage.getItem(KEY) === 'fa' ? 'fa' : 'en'; } catch {}

  const dict = {};
  const fill = () => { const FA = window.FARSH_FA; if (FA && !dict.__ok) { Object.assign(dict, FA.data, FA.ui); dict.__ok = 1; cache.clear(); } return !!FA; };
  const nameFa = {};
  for (const r of R) if (r.n && r.fa) nameFa[r.n] = r.fa;
  const areaNames = [...new Set(Object.values(AR))].sort((a, b) => b.length - a.length);
  const placeNames = [...new Set(R.map(r => r.n))].sort((a, b) => b.length - a.length);
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const allNames = [...new Set([...areaNames, ...placeNames])].sort((a, b) => b.length - a.length);
  const isArea = new Set(areaNames.filter(a => !nameFa[a]));
  const reNames = new RegExp('(?<![A-Za-z])(' + allNames.map(rx).join('|') + ')(?![A-Za-z])', 'g');
  const PD = '۰۱۲۳۴۵۶۷۸۹';
  const faDigits = s => s.replace(/[0-9]/g, d => PD[d]).replace(/(\d|[۰-۹])\.(?=[۰-۹])/g, '$1٫').replace(/%/g, '٪');

  const cache = new Map();
  fill();
  // Sentences built from parts ("Village · Hamadan · also Qaragozlu villages", "Weft colour: red vs blue."):
  // translate each part and join them with the Farsi separator.
  const SEPS = [[' — ', ' — '], [' · ', ' · '], ['; ', '؛ '], [': ', ': '], [' → ', ' ← '], [' vs ', ' در برابر '], [', ', '، ']];
  function part(p) {
    if (!/[A-Za-z]/.test(p) || /^https?:\/\/\S+$/.test(p)) return p;
    let tail = '';
    const m = p.match(/^(.*?)([.]?)$/);
    let core = m[1]; tail = m[2] ? '.' : '';
    let lead = '';
    if (/^also /.test(core)) { lead = (dict.also || 'also') + ' '; core = core.slice(5); }
    const f = translate(core);
    return f == null ? null : lead + f + tail;
  }
  function split(t) {
    for (const [sep, fa] of SEPS) {
      if (!t.includes(sep)) continue;
      const parts = t.split(sep).map(part);
      if (parts.every(x => x != null)) return parts.join(fa);
    }
    if (/^also /.test(t) || /\.$/.test(t)) { const f = part(t); if (f != null && f !== t) return f; }
    return null;
  }
  function translate(raw) {
    const t = raw.replace(/\s+/g, ' ').trim();
    if (!t) return null;
    if (cache.has(t)) return cache.get(t);
    let out = null;
    if (dict[t] != null) out = dict[t];
    else if (nameFa[t]) out = nameFa[t];
    else {
      const slots = [], nums = [];
      const both = new Set(areaNames);
      const mk = amb => t.replace(reNames, m => (both.has(m) && (amb || isArea.has(m))) ? '{A}' : '{P}').replace(/\d+(\.\d+)?/g, '#');
      t.replace(reNames, m => { slots.push(nameFa[m] || dict[m] || m); return m; });
      let key = mk(false); if (dict[key] == null) key = mk(true);
      t.replace(/\d+(\.\d+)?/g, m => { nums.push(m); return m; });
      const f = dict[key];
      if (f != null) {
        let i = 0, j = 0;
        out = f.replace(/\{[AP]\}/g, () => slots[i++] ?? '').replace(/#/g, () => nums[j++] ?? '#');
      } else if (!/[A-Za-z]/.test(t) && /\d/.test(t)) out = t; // numbers only: digits converted below
      else out = split(t);
    }
    if (out != null) out = faDigits(out);
    if (cache.size > 5000) cache.clear();
    cache.set(t, out);
    return out;
  }
  window.__farshT = s => (lang === 'fa' ? translate(String(s)) ?? s : s);

  // ---- applying it to the page
  const orig = new WeakMap(), done = new WeakMap(), origAttr = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const skip = el => !el || el.closest('script,style,code,textarea,[data-noi18n]');
  function doText(n) {
    if (done.get(n) === n.nodeValue) return;
    const src = n.nodeValue;
    if (!/[A-Za-z0-9]/.test(src) || skip(n.parentElement)) return;
    const f = translate(src);
    if (f == null) return;
    const lead = src.match(/^\s*/)[0], tail = src.match(/\s*$/)[0];
    orig.set(n, src);
    const v = lead + f + tail;
    done.set(n, v);
    n.nodeValue = v;
  }
  function doAttrs(el) {
    if (skip(el)) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute(a), mem = origAttr.get(el) || {};
      if (mem['t_' + a] === v) continue;
      const f = translate(v);
      if (f == null) continue;
      mem[a] = v; mem['t_' + a] = f; origAttr.set(el, mem);
      el.setAttribute(a, f);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = root.nodeType === 1 ? root : w.nextNode();
    for (; n; n = w.nextNode()) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  let busy = false;
  const mo = new MutationObserver(list => {
    if (lang !== 'fa' || busy) return;
    busy = true;
    try {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    } finally { busy = false; }
  });
  function restore() {
    const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 3) { if (orig.has(n) && done.get(n) === n.nodeValue) n.nodeValue = orig.get(n); orig.delete(n); done.delete(n); }
      else { const mem = origAttr.get(n); if (mem) { for (const a of ATTRS) if (mem[a] != null && n.getAttribute(a) === mem['t_' + a]) n.setAttribute(a, mem[a]); origAttr.delete(n); } }
    }
  }

  const titles = { en: document.title };
  function apply() {
    const h = document.documentElement;
    h.lang = lang; h.dir = lang === 'fa' ? 'rtl' : 'ltr';
    h.classList.toggle('fa', lang === 'fa');
    if (lang === 'fa') {
      document.title = translate(titles.en) || 'فرش';
      walk(document.documentElement);
      mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    } else {
      mo.disconnect();
      document.title = titles.en;
      restore();
    }
    const b = document.getElementById('langbtn');
    if (b) { b.textContent = lang === 'fa' ? 'English' : 'فارسی'; b.setAttribute('aria-label', lang === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'); b.lang = lang === 'fa' ? 'en' : 'fa'; }
    window.__farshLang = lang;
    document.dispatchEvent(new CustomEvent('farsh:lang', { detail: lang }));
  }
  // the Farsi dictionary is only downloaded when Farsi is chosen
  let faLoading = null;
  const loadFA = () => fill() ? Promise.resolve() : (faLoading ||= new Promise(res => { const sc = document.createElement('script'); sc.src = 'fa.js'; sc.onload = sc.onerror = () => { fill(); res(); }; document.head.appendChild(sc); }));
  window.__farshSetLang = async l => { lang = l === 'fa' ? 'fa' : 'en'; try { localStorage.setItem(KEY, lang); } catch {} if (lang === 'fa') await loadFA(); apply(); };
  window.__farshLang = lang;

  // the switch, at the top beside the theme buttons
  function addButton() {
    if (document.getElementById('langbtn')) return;
    const b = document.createElement('button');
    b.id = 'langbtn'; b.type = 'button'; b.className = 'langbtn'; b.dataset.noi18n = '';
    b.onclick = () => window.__farshSetLang(lang === 'fa' ? 'en' : 'fa');
    const theme = document.getElementById('theme');
    if (theme) theme.before(b); else document.body.prepend(b);
  }
  const start = () => { addButton(); if (lang === 'fa') apply(); else { const b = document.getElementById('langbtn'); if (b) { b.textContent = 'فارسی'; b.lang = 'fa'; b.setAttribute('aria-label', 'تغییر زبان به فارسی'); } } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // translate the very first render too: watch from the start when Farsi is on
  if (lang === 'fa') { document.documentElement.lang = 'fa'; document.documentElement.dir = 'rtl'; document.documentElement.classList.add('fa'); mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS }); }
})();
