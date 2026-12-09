/* =====================================================================
   99-boot.js · Start: Klausuraufgaben als Übungen registrieren, Theme, Router
   ===================================================================== */
DATA.klausur.forEach(k => k.ex && DATA.ex[k.ex] ? X({ ...DATA.ex[k.ex], id: 'kA' + k.nr, st: k.st[0], also: k.st.slice(1), title: 'Klausur A' + k.nr + ': ' + k.short + ' (' + k.pts + ' Pkt)', prompt: 'Baue das Diagramm aus dem Sachverhalt komplett nach – in der Klausur zeichnest du genau das auf Papier.', pts: k.pts, klausur: true }) : X({ id: 'kA' + k.nr, type: 'free', st: k.st[0], also: k.st.slice(1), title: 'Klausur A' + k.nr + ': ' + k.short + ' (' + k.pts + ' Pkt)', q: k.q, a: k.muster, pts: k.pts, klausur: true, ctx: k.ctx, fig: k.fig, figTree: k.figTree }));

loadState();
(function theme() {
  const btn = $('#themeBtn');
  const set = t => { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem(THEME_KEY, t); } catch (e) {} };
  btn.addEventListener('click', () => set(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
  // ohne gespeicherte Wahl: Systemeinstellung übernehmen
  try { if (!localStorage.getItem(THEME_KEY) && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.setAttribute('data-theme', 'dark'); } catch (e) {}
})();
window.addEventListener('hashchange', render);
let fitTimer = null;
new MutationObserver(() => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitTables($('#main')), 120); }).observe($('#main'), { childList: true, subtree: true });
window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitTables($('#main')), 200); });
render();
window[CFG.id === 'db' ? '__DBLT' : '__OPSY'] = { DATA, CFG, get ST() { return ST; }, ENGINES, GEN, render, go };
