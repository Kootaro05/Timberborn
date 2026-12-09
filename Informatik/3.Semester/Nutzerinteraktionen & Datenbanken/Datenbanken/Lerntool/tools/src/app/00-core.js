/* =====================================================================
   00-core.js · Datencontainer, Helfer, Speicher (localStorage), Router
   ===================================================================== */
'use strict';

/* ---------- Datencontainer: werden von src/data/*.js befüllt ---------- */
const DATA = { teile: [], stations: [], ex: {}, fragen: {}, g: {}, klausur: [], spick: {}, befehle: [], bruecken: [] };
function TEIL(o) { DATA.teile.push(o); }
function S(o) { DATA.stations.push(o); }
function X(o) {
  if (DATA.ex[o.id] || DATA.fragen[o.id]) throw new Error('Doppelte Übungs-ID ' + o.id);
  // Freitextfragen sind keine Übung mehr (nichts auswertbar), sondern Prüfungsfragen-Karteikarten
  if (o.type === 'free' && !o.klausur) DATA.fragen[o.id] = o; else DATA.ex[o.id] = o;
}
function G(id, o) { DATA.g[id] = o; }
function K(o) { DATA.klausur.push(o); }
/* Lerninhalte ergänzen: Merksatz (merke), Prüfungsfalle (falle), Querverweise (siehe) je Thema */
function LERN(map) { for (const id in map) { const st = DATA.stations.find(s => s.id === id); if (!st) throw new Error('LERN: Station unbekannt ' + id); Object.assign(st, map[id]); } }

/* ---------- DOM-Helfer ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
  }
  return el;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Mini-Markup für Inhalte:
   [[verb]] → Fachverb-Hervorhebung · **fett** · `code` · ^n → Hochzahl (2^32) */
function fmt(s) {
  if (s == null) return '';
  return String(s)
    .replace(/\[\[([^\]]+)\]\]/g, '<span class="vb">$1</span>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/(\d)\^(\w+)/g, '$1<sup>$2</sup>');
}
const plain = s => String(s).replace(/\[\[|\]\]|\*\*|`/g, '');
function ul(items, cls) { return '<ul' + (cls ? ' class="' + cls + '"' : '') + '>' + items.map(i => '<li>' + fmt(i) + '</li>').join('') + '</ul>'; }

function shuffle(arr, seedless = true) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/* mischen, aber nie die Ausgangsreihenfolge zurückgeben */
function shuffleNotSame(arr, same) {
  if (arr.length < 2) return arr.slice();
  for (let k = 0; k < 20; k++) { const a = shuffle(arr); if (!same(a)) return a; }
  return arr.slice().reverse();
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const fmtNum = (n, d = 2) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('de-DE');
function parseNum(s) {
  if (s == null) return NaN;
  const t = String(s).trim().replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  return t === '' ? NaN : Number(t);
}

function toast(msg, ms = 2200) {
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

/* Eigener Bestätigungsdialog (statt confirm(), das in eingebetteten Ansichten blockiert sein kann) */
function ask(msg, onYes, yesLabel) {
  const bg = h('div', { class: 'modalbg', role: 'dialog', 'aria-modal': 'true' });
  const close = () => bg.remove();
  const yes = h('button', { type: 'button', class: 'btn primary', onclick: () => { close(); onYes(); } }, yesLabel || 'Ja');
  bg.appendChild(h('div', { class: 'modal' }, h('p', null, msg), h('div', { class: 'row' }, yes, h('button', { type: 'button', class: 'btn ghost', onclick: close }, 'Abbrechen'))));
  bg.addEventListener('click', e => { if (e.target === bg) close(); });
  document.body.appendChild(bg); yes.focus();
}

/* ---------- Speicher ---------- */
const KEY = CFG.key;
const THEME_KEY = CFG.themeKey;
const DAY = 86400000;
const BOX_DAYS = [0, 0, 1, 3, 7, 16]; // Leitner-Fächer 1–5 → Abstand in Tagen

function freshState() {
  return { v: 1, created: Date.now(), stations: {}, items: {}, exams: [], examRun: null, quizLast: null, last: null };
}
let ST = freshState();
let memOnly = false;
function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) ST = Object.assign(freshState(), s); }
  } catch (e) { memOnly = true; }
}
function save() {
  if (memOnly) return;
  try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { memOnly = true; }
}

/* Station: gesehen + Selbsteinschätzung */
function stState(id) { return ST.stations[id] || {}; }
function markSeen(id) { const s = ST.stations[id] || (ST.stations[id] = {}); if (!s.seen) { s.seen = Date.now(); save(); } }
function setConf(id, conf) { const s = ST.stations[id] || (ST.stations[id] = {}); s.conf = s.conf === conf ? undefined : conf; s.t = Date.now(); save(); }

/* Übungs-Item: Leitner-Box. q: 1 = richtig, 0.5 = teilweise, 0 = falsch */
function itemState(id) { return ST.items[id] || null; }
function record(id, q) {
  const it = ST.items[id] || (ST.items[id] = { box: 0, ok: 0, bad: 0, n: 0 });
  it.n++; it.last = Date.now(); it.lastQ = q;
  if (q >= 1) { it.ok++; it.box = Math.min(5, Math.max(1, it.box) + 1); }
  else if (q > 0) { it.box = Math.max(1, it.box); }
  else { it.bad++; it.box = 1; }
  it.due = Date.now() + (q >= 1 ? BOX_DAYS[it.box] * DAY : q > 0 ? DAY : 10 * 60000);
  save();
}
const isDue = it => it && it.due <= Date.now();
const solved = id => { const it = ST.items[id]; return !!(it && it.ok > 0); };
const weakItem = id => { const it = ST.items[id]; return !!(it && it.n > 0 && (it.box <= 1 || it.bad > it.ok)); };

/* Export / Import */
function exportState() {
  const blob = new Blob([JSON.stringify(ST, null, 1)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: CFG.exportName + '-' + new Date().toISOString().slice(0, 10) + '.json' });
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importState(file, done) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const s = JSON.parse(r.result);
      if (!s || s.v !== 1 || typeof s.items !== 'object') throw new Error('Format');
      ST = Object.assign(freshState(), s); save(); toast('Fortschritt importiert ✓'); done && done();
    } catch (e) { toast('Datei ist kein gültiger Lerntool-Export.'); }
  };
  r.readAsText(file);
}

/* ---------- Abgeleitete Daten ---------- */
const stationById = id => DATA.stations.find(s => s.id === id);
const teilById = id => DATA.teile.find(t => t.id === id);
const stationsOf = teil => DATA.stations.filter(s => s.teil === teil);
function exOfStation(id) { return Object.values(DATA.ex).filter(x => x.st === id || (x.also || []).includes(id)); }
function teilOfEx(x) { const s = stationById(x.st); return s ? s.teil : null; }
const TYPE_LABEL = { mc: 'Auswahl', tf: 'Richtig/Falsch', cloze: 'Lückentext', slots: 'Zuordnung', buckets: 'Sortieren', order: 'Reihenfolge', bug: 'Fehler finden', build: 'Bausteine', calc: 'Rechnen', rapick: 'Relationen', free: 'Klausuraufgabe' };
const TYPE_ORDER = ['mc', 'tf', 'cloze', 'slots', 'buckets', 'order', 'bug', 'build', 'calc', 'rapick'];
/* Schwierigkeit 1 Grundlagen · 2 Anwenden · 3 Prüfungsniveau (Daten können lvl setzen) */
const LVL_LABEL = { 1: 'Grundlagen', 2: 'Anwenden', 3: 'Prüfungsniveau' };
function lvlOf(x) {
  if (x.lvl) return x.lvl;
  if (x.type === 'slots') return x.g ? 2 : 1;
  return { mc: 1, tf: 1, cloze: 1, buckets: 2, order: 2, bug: 2, rapick: 2, build: 3, calc: 3, free: 3 }[x.type] || 2;
}
/* Übungsbereich: alles Auswertbare außer den Klausuraufgaben (die leben im Bereich Klausur) */
const practiceEx = () => Object.values(DATA.ex).filter(x => x.type !== 'free' && !x.klausur);
function exStatus(id) { const it = ST.items[id]; return !it ? 'open' : it.lastQ >= 1 ? 'ok' : 'bad'; }
const fehlerIds = () => practiceEx().filter(x => exStatus(x.id) === 'bad').map(x => x.id);
function stExercises(sid) { return practiceEx().filter(x => x.st === sid || (x.also || []).includes(sid)); }
/* Position merken („Weiter, wo du warst“) */
function remember(href, label) { ST.last = { href, label, t: Date.now() }; save(); }

/* ---------- Router ---------- */
const ROUTES = [];
function route(re, fn) { ROUTES.push([re, fn]); }
let cleanup = [];
function onLeave(fn) { cleanup.push(fn); }
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
/* Schmale Bildschirme: zu breite Tabellen erst verdichten, dann als Karten stapeln
   (statt seitlich zu scrollen). Läuft nach jedem Rendern und bei Änderungen im Inhalt. */
function fitTables(root) {
  if (innerWidth > 760) return;
  $$('table.t', root).forEach(t => {
    if (t.classList.contains('stack') || !t.parentElement) return;
    const avail = t.parentElement.clientWidth;
    if (t.scrollWidth <= avail + 1) return;
    t.classList.add('tight');
    if (t.scrollWidth <= avail + 1 || t.classList.contains('nostack')) return;
    const head = t.rows[0];
    if (!head || !head.querySelector('th')) return;
    const labels = [...head.cells].map(c => c.textContent.trim());
    head.classList.add('hdr');
    [...t.rows].slice(1).forEach(r => [...r.cells].forEach((c, i) => { if (!c.dataset.l && labels[i]) c.dataset.l = labels[i]; }));
    t.classList.add('stack');
  });
}

/* Wo bin ich? – Brotkrume in der Kopfzeile, von jeder Seite gesetzt */
let crumbSet = false;
function crumb(...parts) {
  crumbSet = true;
  const el = $('#crumb'); if (!el) return;
  el.innerHTML = '';
  parts.filter(Boolean).forEach((p, i) => { if (i) el.appendChild(h('span', { class: 'sep' }, '›')); el.appendChild(Array.isArray(p) ? h('a', { href: p[1] }, p[0]) : h('span', null, p)); });
}
function render() {
  cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = [];
  const path = location.hash.replace(/^#/, '') || '/';
  const main = $('#main');
  main.innerHTML = '';
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      fn(main, ...m.slice(1).map(decodeURIComponent));
      const tab = path.split('/')[1] || 'home';
      const map = { station: 'lernen', spick: 'lernen', ex: 'ueben', paare: 'ueben', sim: 'ueben', quiz: 'ueben', runde: 'ueben' };
      $$('#tabs a').forEach(a => { const on = a.dataset.tab === (map[tab] || tab); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      if (!crumbSet) crumb(null);
      crumbSet = false;
      updateProgressPill();
      window.scrollTo(0, 0);
      updateTimerPill();
      requestAnimationFrame(() => fitTables(main));
      return;
    }
  }
  main.appendChild(h('p', null, 'Seite nicht gefunden. ', h('a', { href: '#/' }, 'Zur Übersicht')));
}
