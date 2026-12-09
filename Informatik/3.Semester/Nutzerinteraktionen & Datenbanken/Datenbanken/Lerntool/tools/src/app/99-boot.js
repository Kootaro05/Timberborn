/* =====================================================================
   99-boot.js · Start: Klausuraufgaben als Übungen registrieren, Theme, Router
   ===================================================================== */
DATA.klausur.forEach(k => k.ex && DATA.ex[k.ex] ? X({ ...DATA.ex[k.ex], id: 'kA' + k.nr, st: k.st[0], also: k.st.slice(1), title: 'Klausur A' + k.nr + ': ' + k.short + ' (' + k.pts + ' Pkt)', prompt: 'Baue das Diagramm aus dem Sachverhalt komplett nach – in der Klausur zeichnest du genau das auf Papier.', pts: k.pts, klausur: true }) : X({ id: 'kA' + k.nr, type: 'free', st: k.st[0], also: k.st.slice(1), title: 'Klausur A' + k.nr + ': ' + k.short + ' (' + k.pts + ' Pkt)', q: k.q, a: k.muster, pts: k.pts, klausur: true, ctx: k.ctx, fig: k.fig, figTree: k.figTree }));

loadState();
(function theme() {
  const btn = $('#themeBtn');
  const set = t => { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem(THEME_KEY, t); } catch (e) {} };
  btn.addEventListener('click', () => set(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
})();
window.addEventListener('hashchange', render);
render();
window.__DBLT = { DATA, get ST() { return ST; }, ENGINES, GEN, render, go };
