#!/usr/bin/env node
/*
 * Baut das Datenbanken-Lerntool zu EINER self-contained ../index.html (Hausstil timberborn.de:
 * CSS und JS inline, nur Google Fonts extern) und prüft vorher alle Lerninhalte.
 *
 *   node tools/build.mjs            → baut ../index.html
 *   node tools/build.mjs --check    → prüft nur, schreibt nichts
 *
 * Aufbau der Quellen:
 *   src/template.html   Seitengerüst mit Platzhaltern
 *   src/style.css       Hausstil + Komponenten
 *   src/app/*.js        Engines (Router, Drag & Drop, Grafik, Übungen, Simulatoren, Klausur)
 *   src/data/*.js       Lerninhalte (teil1, teil2, teil3, klausur, spick)
 * Keine Abhängigkeiten außer Node ≥ 18.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'src');
const read = p => readFileSync(join(src, p), 'utf8');
const appFiles = readdirSync(join(src, 'app')).filter(f => f.endsWith('.js')).sort();
const DATA_ORDER = ['teil1.js', 'teil2.js', 'teil3.js', 'teil4.js', 'teil5.js', 'teil6.js', 'klausur.js', 'spick.js'];
const dataFiles = readdirSync(join(src, 'data')).filter(f => f.endsWith('.js'));
for (const f of dataFiles) if (!DATA_ORDER.includes(f)) DATA_ORDER.push(f);

const boot = appFiles.filter(f => f.startsWith('99'));
const pre = appFiles.filter(f => !f.startsWith('99'));
const parts = [
  ...pre.map(f => ['app/' + f, read('app/' + f)]),
  ...DATA_ORDER.map(f => ['data/' + f, read('data/' + f)]),
  ...boot.map(f => ['app/' + f, read('app/' + f)])
];
const js = parts.map(([n, c]) => '/* ===== ' + n + ' ===== */\n' + c.trim() + '\n').join('\n');

/* ---------- 1. Syntax ---------- */
try { new vm.Script(js, { filename: 'bundle.js' }); }
catch (e) { console.error('✗ Syntaxfehler im Bundle:', e.message); process.exit(1); }

/* ---------- 2. Inhalte prüfen (Daten in einer Sandbox ausführen) ---------- */
const errs = [], warn = [];
const ctx = vm.createContext({ console });
for (const f of appFiles.filter(f => f.startsWith('00'))) vm.runInContext(read('app/' + f), ctx, { filename: f });
for (const f of DATA_ORDER) vm.runInContext(read('data/' + f), ctx, { filename: f });
const D = vm.runInContext('DATA', ctx);
const allApp = appFiles.map(f => read('app/' + f)).join('\n');
const gens = [...allApp.matchAll(/GEN\.(\w+)\s*=/g)].map(m => m[1]);
const sims = [...read('app/40-sims.js').matchAll(/\{ id: '(\w+)',(?: grp: '\w+',)? t: '/g)].map(m => m[1]);

const ids = new Set();
D.teile.forEach(t => { if (!t.id || !t.title || !t.short || !t.lead) errs.push('Teil unvollständig: ' + JSON.stringify(t)); });
D.stations.forEach(s => {
  if (ids.has(s.id)) errs.push('Station doppelt: ' + s.id); ids.add(s.id);
  if (!D.teile.some(t => t.id === s.teil)) errs.push(s.id + ': unbekannter Teil ' + s.teil);
  if (!s.title || !Array.isArray(s.safe) || !s.safe.length) errs.push(s.id + ': Titel/Klausur-Safe fehlt');
  if (!s.worum) warn.push(s.id + ': kein „Worum geht es?“');
  if (!s.verben || !s.verben.length) warn.push(s.id + ': keine Fachverben');
  [].concat(s.g || []).forEach(g => { if (!D.g[g]) errs.push(s.id + ': Grafik fehlt ' + g); });
  (s.sims || []).forEach(x => { if (!sims.includes(x)) errs.push(s.id + ': Simulator fehlt ' + x); });
  (s.klausur || []).forEach(n => { if (!D.klausur.some(k => k.nr === n)) errs.push(s.id + ': Klausuraufgabe fehlt ' + n); });
});
for (const [gid, g] of Object.entries(D.g)) {
  const nid = new Set();
  (g.nodes || []).forEach(n => {
    if (nid.has(n.id)) errs.push(gid + ': Knoten doppelt ' + n.id); nid.add(n.id);
    const [x0, y0, x1, y1] = n.r ? [n.cx - n.r, n.cy - n.r, n.cx + n.r, n.cy + n.r] : [n.x, n.y, n.x + n.w, n.y + n.h];
    if ([x0, y0, x1, y1].some(v => typeof v !== 'number' || isNaN(v))) errs.push(gid + '/' + n.id + ': Koordinaten fehlen');
    if (x0 < 0 || y0 < 0 || x1 > g.w || y1 > g.h) errs.push(gid + '/' + n.id + ': außerhalb der Zeichenfläche');
  });
}
const used = new Set();
for (const x of Object.values(D.ex)) {
  const p = 'Übung ' + x.id + ': ';
  if (!D.stations.some(s => s.id === x.st)) errs.push(p + 'Station unbekannt ' + x.st);
  (x.also || []).forEach(a => { if (!D.stations.some(s => s.id === a)) errs.push(p + 'also unbekannt ' + a); });
  if (!x.title) errs.push(p + 'Titel fehlt');
  [].concat(x.fig || []).forEach(g => { if (!D.g[g]) errs.push(p + 'Grafik ' + g + ' fehlt'); });
  switch (x.type) {
    case 'order': if (!(x.items && x.items.length >= 3)) errs.push(p + 'mind. 3 Schritte'); if (new Set(x.items).size !== x.items.length) errs.push(p + 'doppelte Schritte'); break;
    case 'slots': {
      if (x.g) { const g = D.g[x.g]; if (!g) { errs.push(p + 'Grafik fehlt ' + x.g); break; } const a = g.nodes.filter(n => n.ans); if (a.length < 2) errs.push(p + 'Grafik hat < 2 Felder'); used.add(x.g); }
      else if (!(x.pairs && x.pairs.length >= 2)) errs.push(p + 'pairs fehlen');
      break;
    }
    case 'buckets': if (!(x.buckets && x.buckets.length >= 2 && x.buckets.every(b => b.items.length))) errs.push(p + 'Buckets unvollständig'); break;
    case 'cloze': { const t = [].concat(x.text).join(' '); const n = (t.match(/\{\{[^}]+\}\}/g) || []).length; if (!n) errs.push(p + 'keine Lücke'); break; }
    case 'mc': if (!(x.o && x.o.length >= 2) || [].concat(x.c).some(i => !(i >= 0 && i < x.o.length))) errs.push(p + 'Optionen/Lösung ungültig'); if (Array.isArray(x.why) && x.why.length !== x.o.length) errs.push(p + 'why passt nicht zu den Optionen'); break;
    case 'calc': if (!gens.includes(x.gen)) errs.push(p + 'Generator fehlt ' + x.gen); break;
    case 'free': if (!x.q || !x.a) errs.push(p + 'Frage/Musterlösung fehlt'); if (!x.klausur) errs.push(p + 'Freitext nur für Klausuraufgaben'); break;
    case 'tf': {
      if (!(x.items && x.items.length >= 3)) { errs.push(p + 'mind. 3 Aussagen'); break; }
      x.items.forEach((it, i) => { if (!it.s || typeof it.ok !== 'boolean') errs.push(p + 'Aussage ' + (i + 1) + ' unvollständig'); if (it.ok === false && !it.fix) errs.push(p + 'Aussage ' + (i + 1) + ': Korrektur (fix) fehlt'); if (!it.why) warn.push(p + 'Aussage ' + (i + 1) + ' ohne Begründung'); });
      if (!x.items.some(it => it.ok) || !x.items.some(it => !it.ok)) errs.push(p + 'braucht richtige UND falsche Aussagen');
      break;
    }
    case 'bug': {
      if (!(x.lines && x.lines.length >= 3) || !x.bad || !Object.keys(x.bad).length) { errs.push(p + 'lines/bad fehlen'); break; }
      Object.entries(x.bad).forEach(([i, b]) => { if (!(+i >= 0 && +i < x.lines.length)) errs.push(p + 'bad-Index ' + i + ' ungültig'); if (!b.fix || !b.why) errs.push(p + 'Zeile ' + (+i + 1) + ': fix/why fehlt'); });
      break;
    }
    case 'build': if (!(x.sol && x.sol.length >= 3)) errs.push(p + 'sol (mind. 3 Bausteine) fehlt'); (x.alt || []).forEach(a => { if ([...a].sort().join('|') !== [...x.sol].sort().join('|')) errs.push(p + 'alt nutzt andere Bausteine als sol'); }); break;
    case 'rapick': if (!x.db || (x.db !== 'random' && !x.expr)) errs.push(p + 'db/expr fehlt'); break;
    default: errs.push(p + 'unbekannter Typ ' + x.type);
  }
}
const nrs = D.klausur.map(k => k.nr).sort((a, b) => a - b);
if (nrs.join() !== Array.from({ length: 6 }, (_, i) => i + 1).join()) errs.push('Klausur: Aufgaben 1–6 unvollständig: ' + nrs.join());
D.klausur.forEach(k => {
  const sum = k.rubric.reduce((s, r) => s + r[1], 0);
  if (sum < k.pts) errs.push('A' + k.nr + ': Punkteraster ' + sum + ' < ' + k.pts);
  (k.st || []).forEach(s => { if (!D.stations.some(z => z.id === s)) errs.push('A' + k.nr + ': Station unbekannt ' + s); });
  if (!k.st || !k.st.length) errs.push('A' + k.nr + ': keine Station');
  if (!k.short || !k.q || !k.muster) errs.push('A' + k.nr + ': Text fehlt');
});
D.teile.forEach(t => { if (!D.spick[t.id]) errs.push('Spickzettel fehlt für ' + t.id); });
for (const s of D.stations) if (!Object.values(D.ex).some(x => x.st === s.id || (x.also || []).includes(s.id)) && !(s.sims || []).length && !D.klausur.some(k => k.st.includes(s.id))) warn.push(s.id + ': keine Übung');

const noWhy = Object.values(D.ex).filter(x => x.type === 'mc' && !x.why).map(x => x.id);
if (noWhy.length) warn.push('Auswahlfragen ohne Erklärung: ' + noWhy.join(', '));
for (const x of Object.values(D.fragen)) if (!x.q || !x.a || !D.stations.some(s => s.id === x.st)) errs.push('Prüfungsfrage ' + x.id + ': Frage/Antwort/Station fehlt');
const count = t => Object.values(D.ex).filter(x => x.type === t).length;
console.log('Inhalte: ' + D.stations.length + ' Stationen · ' + Object.keys(D.ex).length + ' Übungen (+' + D.klausur.length + ' Klausuraufgaben) · ' + Object.keys(D.g).length + ' Grafiken');
console.log('  ' + ['mc', 'tf', 'cloze', 'slots', 'buckets', 'order', 'bug', 'build', 'calc', 'rapick'].map(t => t + ' ' + count(t)).join(' · ') + ' · Prüfungsfragen (Karten) ' + Object.keys(D.fragen).length);
console.log('  Klausur: ' + D.klausur.reduce((s, k) => s + k.pts, 0) + ' Pkt in ' + D.klausur.length + ' Aufgaben');
warn.forEach(w => console.log('  ⚠ ' + w));
if (errs.length) { errs.forEach(e => console.error('  ✗ ' + e)); console.error('✗ ' + errs.length + ' Fehler – nichts geschrieben.'); process.exit(1); }

/* ---------- 3. Zusammenbauen ---------- */
if (process.argv.includes('--check')) { console.log('✓ Prüfung bestanden.'); process.exit(0); }
const html = read('template.html')
  .replace('/*__CSS__*/', () => read('style.css').trim())
  .replace('/*__JS__*/', () => js.replace(/<\/script/gi, '<\\/script'));
const out = join(here, '..', 'index.html');
writeFileSync(out, html);
console.log('✓ ' + out + ' (' + Math.round(html.length / 1024) + ' KB)');
