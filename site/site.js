// Website-only behaviour: the rugs on the home page and the link to photo identification in Claude.
(() => {
  const F = window.__farsh;
  document.getElementById('openClaude').href = window.FARSH_SITE.claudeUrl;
  document.getElementById('homeRugs').innerHTML = ['heriz', 'kashan', 'qashqai'].map(id => {
    const r = F.byId[id];
    return `<a href="#region-${id}"><img src="${F.rugURL(r)}" alt=""><span>${F.esc(r.n)}</span></a>`;
  }).join('');
})();
