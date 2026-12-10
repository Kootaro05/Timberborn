/* =====================================================================
   55-progress.js · Lernfortschritt: Kennzahlen je Thema/Teil, Fortschritts-
   anzeige in der Kopfzeile, Note und Schwächen-Block für die Probeklausur
   ===================================================================== */

/* Thema (Station): Aufgaben richtig/falsch/offen + Selbsteinschätzung */
function stStats(sid) {
  const xs = stExercises(sid), c = { n: xs.length, ok: 0, bad: 0, open: 0 };
  xs.forEach(x => c[exStatus(x.id)]++);
  const st = stState(sid);
  c.seen = !!st.seen;
  c.hard = st.conf === 'unsicher' || c.bad > 0;
  c.done = st.conf === 'sitzt' || (c.n > 0 && c.ok === c.n);
  return c;
}
/* Teil: Summe über seine Themen (Aufgaben nur einmal gezählt) */
function teilStats(teil) {
  const sts = stationsOf(teil), xs = practiceEx().filter(x => teilOfEx(x) === teil);
  const c = { n: sts.length, seen: 0, done: 0, hard: 0, ex: xs.length, ok: 0, bad: 0, open: 0 };
  sts.forEach(s => { const z = stStats(s.id); if (z.seen) c.seen++; if (z.done) c.done++; else if (z.hard) c.hard++; });
  xs.forEach(x => c[exStatus(x.id)]++);
  return c;
}
function allStats() {
  const xs = practiceEx(), c = { ex: xs.length, ok: 0, bad: 0, open: 0 };
  xs.forEach(x => c[exStatus(x.id)]++);
  c.st = DATA.stations.length;
  c.done = DATA.stations.filter(s => stStats(s.id).done).length;
  c.seen = DATA.stations.filter(s => stState(s.id).seen).length;
  return c;
}
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

/* Balken: [[Anteil, Klasse], …] · Klassen s (grün), r (rot), u (amber), x (indigo) */
function bar(parts, label) { return h('div', { class: 'bar', role: 'img', 'aria-label': label || '' }, parts.map(([v, c]) => v > 0 ? h('i', { class: c, style: { width: (v * 100).toFixed(1) + '%' } }) : null)); }
function exBar(c) { const n = Math.max(1, c.ok + c.bad + c.open); return bar([[c.ok / n, 's'], [c.bad / n, 'r']], c.ok + ' richtig, ' + c.bad + ' falsch, ' + c.open + ' offen'); }

function updateProgressPill() {
  const el = $('#ppill'); if (!el) return;
  const c = allStats();
  el.innerHTML = '';
  const p = pct(c.ok, c.ex);
  el.appendChild(s('svg', { viewBox: '0 0 36 36', class: 'pring', 'aria-hidden': 'true' }, s('circle', { cx: 18, cy: 18, r: 15, class: 'bg' }), s('circle', { cx: 18, cy: 18, r: 15, class: 'fg', 'stroke-dasharray': (p * 0.9425).toFixed(1) + ' 94.25' })));
  el.appendChild(h('span', null, p + ' %'));
  el.title = c.ok + ' von ' + c.ex + ' Aufgaben richtig gelöst · ' + c.done + ' von ' + c.st + ' Themen beherrscht';
  el.setAttribute('aria-label', 'Fortschritt: ' + el.title);
}

/* Status-Symbol einer Aufgabe */
function statusMark(id) {
  const st = exStatus(id);
  return h('span', { class: 'smark ' + st, title: st === 'ok' ? 'zuletzt richtig' : st === 'bad' ? 'zuletzt falsch – wiederholen' : 'noch offen' }, st === 'ok' ? '✓' : st === 'bad' ? '✗' : '');
}
function lvlDots(x) { const l = lvlOf(x); return h('span', { class: 'lvl l' + l, title: 'Schwierigkeit: ' + LVL_LABEL[l] }, h('i'), h('i'), h('i')); }
function exItem(x, opts = {}) {
  return h('a', { class: 'exitem', href: opts.href || '#/ex/' + x.id }, statusMark(x.id),
    h('span', { class: 'nm' }, h('span', { html: fmt(x.title) }), h('span', { class: 'sub' }, TYPE_LABEL[x.type] + (opts.st ? ' · ' + stationById(x.st).title : ''))), lvlDots(x));
}

/* ---------- Probeklausur: Note und Schwächen ---------- */
/* Notenschlüssel (geschätzt, üblicher 50-%-Schlüssel der Hochschule) */
function grade(p) {
  const steps = [[95, '1,0'], [90, '1,3'], [85, '1,7'], [80, '2,0'], [75, '2,3'], [70, '2,7'], [65, '3,0'], [60, '3,3'], [55, '3,7'], [50, '4,0']];
  for (const [g, n] of steps) if (p >= g) return n;
  return '5,0';
}
/* tasks: [{k, got}] – Aufgaben unter 60 % → zugehörige Themen mit Links */
function weakTopicsBlock(tasks) {
  const weak = tasks.filter(t => t.got < t.k.pts * 0.6);
  const box = h('div', { class: 'card weakbox' }, h('h3', { style: { marginTop: 0 } }, weak.length ? 'Daran solltest du arbeiten' : 'Keine Schwachstelle unter 60 %'));
  if (!weak.length) { box.appendChild(h('p', { class: 'muted small', style: { margin: 0 } }, 'Alle Aufgaben mit mindestens 60 % der Punkte. Für mehr Sicherheit: Fehler wiederholen und Karteikarten.')); return box; }
  const sids = [];
  weak.forEach(t => (t.k.st || []).forEach(sid => { if (!sids.includes(sid)) sids.push(sid); }));
  box.appendChild(h('div', { class: 'weaklist' }, weak.map(t => h('div', { class: 'weak' }, h('span', { class: 'pill r' }, 'A' + t.k.nr), h('span', { class: 'nm' }, t.k.short), h('span', { class: 'mono small' }, fmtNum(t.got, 1) + ' / ' + t.k.pts)))));
  box.appendChild(h('div', { class: 'lab', style: { marginTop: '12px' } }, 'Diese Themen wiederholen'));
  box.appendChild(h('div', { class: 'chips' }, sids.map(sid => { const st = stationById(sid); return st ? h('a', { class: 'chip', href: '#/station/' + sid }, st.title) : null; })));
  const exIds = [...new Set(sids.flatMap(sid => stExercises(sid).map(x => x.id)))];
  if (exIds.length) box.appendChild(h('div', { class: 'row', style: { marginTop: '12px' } }, h('button', { type: 'button', class: 'btn primary', onclick: () => startRound(shuffle(exIds).slice(0, 12), 'Schwächen aus der Probeklausur') }, 'Passende Aufgaben üben (' + Math.min(12, exIds.length) + ')')));
  return box;
}

/* ---------- Lernlandkarte: jedes Thema als Kreis, Farbe = Status ---------- */
function learnMap() {
  const narrow = innerWidth < 600;
  const W = 520, perRow = narrow ? 6 : 9, gap = (W - 72) / (perRow - 1), r = narrow ? 20 : 15, rowH = narrow ? 62 : 52;
  let y = 8; const parts = [];
  DATA.teile.forEach(t => {
    const sts = stationsOf(t.id), rows = Math.ceil(sts.length / perRow);
    parts.push({ t, y0: y, sts }); y += 26 + rows * rowH + 8;
  });
  const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + y, class: 'gfx lmap', role: 'img', 'aria-label': 'Lernlandkarte aller Themen' });
  parts.forEach(({ t, y0, sts }) => {
    const tt = s('text', { x: 10, y: y0 + 16, class: 'b' }); tt.textContent = 'Teil ' + t.nr + ' · ' + t.title; svg.appendChild(tt);
    // Schlangenlinie: jede zweite Reihe läuft zurück
    const pos = sts.map((st, i) => { const row = Math.floor(i / perRow), col = i % perRow, c = row % 2 ? perRow - 1 - col : col; return [36 + c * gap, y0 + 26 + row * rowH + 22]; });
    svg.appendChild(s('path', { d: pos.map(([px, py], i) => (i ? 'L' : 'M') + px + ',' + py).join(' '), class: 'ln mline' }));
    sts.forEach((st, i) => {
      const [px, py] = pos[i], z = stStats(st.id);
      const cls = z.done ? 'ms' : z.hard ? 'mu' : z.seen ? 'mx' : 'mn';
      const lbl = { ms: 'beherrscht', mu: 'schwierig', mx: 'gelesen', mn: 'neu' }[cls];
      const a = s('a', { href: '#/station/' + st.id, class: 'mdot ' + cls });
      a.appendChild(s('title', null, (i + 1) + '. ' + st.title + ' – ' + lbl + (z.n ? ' · ' + z.ok + '/' + z.n + ' Aufgaben richtig' : '')));
      a.appendChild(s('circle', { cx: px, cy: py, r }));
      // Fortschrittsring: Anteil richtig gelöster Aufgaben
      if (z.n && z.ok) { const R = r + 4, C = 2 * Math.PI * R; a.appendChild(s('circle', { cx: px, cy: py, r: R, class: 'mring', 'stroke-dasharray': (C * z.ok / z.n).toFixed(1) + ' ' + C.toFixed(1), transform: 'rotate(-90 ' + px + ' ' + py + ')' })); }
      const tx = s('text', { x: px, y: py + 4.5, 'text-anchor': 'middle' }); tx.textContent = i + 1; a.appendChild(tx);
      svg.appendChild(a);
    });
  });
  return h('div', { class: 'gwrap lmapwrap' }, h('div', { class: 'ghint' }, 'Lernlandkarte · Thema antippen'), svg,
    h('div', { class: 'small muted lmaplegend' }, [['ms', 'beherrscht'], ['mu', 'schwierig'], ['mx', 'gelesen'], ['mn', 'neu'], ['mr', 'Ring = Anteil Aufgaben richtig']].map(([c, l]) => h('span', { class: 'lgi' }, h('span', { class: 'lg ' + c }), ' ' + l))));
}
