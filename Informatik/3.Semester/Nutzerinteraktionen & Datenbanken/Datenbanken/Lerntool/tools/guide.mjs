#!/usr/bin/env node
/*
 * Baut die Lesefassung (Zusammenfassung) ../../index.html aus denselben
 * Lerninhalten wie das Lerntool – eine Quelle, zwei Ausgaben.
 *
 *   node tools/guide.mjs
 *
 * Statische Grafiken (ER-Diagramme, B-Bäume) liegen als exportierte SVGs in
 * src/guide/svg.json (aus dem Lerntool exportiert, siehe README im Ordner tools).
 * Hausstil: CSS aus src/guide/guide.css, nur Google Fonts extern.
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'src');
const read = p => readFileSync(join(src, p), 'utf8');
const ORDER = ['teil1.js', 'teil2.js', 'teil3.js', 'teil4.js', 'teil5.js', 'teil6.js', 'klausur.js', 'spick.js', 'lernen.js'];
const ctx = vm.createContext({ console });
vm.runInContext(read('app/00-config.js'), ctx);
vm.runInContext(read('app/00-core.js'), ctx);
ORDER.forEach(f => vm.runInContext(read('data/' + f), ctx, { filename: f }));
const D = vm.runInContext('DATA', ctx), fmt = vm.runInContext('fmt', ctx), ul = vm.runInContext('ul', ctx), esc = vm.runInContext('esc', ctx);
const SVG = JSON.parse(read('guide/svg.json'));

const fig = (key, cap) => SVG[key] ? '<figure class="fig">' + SVG[key] + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>' : '';
const EXTRA = {
  't6-ins': '<div class="figrow">' + fig('bt_a', '07-01 a) 1, 2, …, 12') + fig('bt_b', '07-01 b) 1, 12, 2, 11, …') + fig('bt_c', '07-01 c) 12, 3, 10, 5, …') + '</div>',
  't6-del': '<div class="figrow">' + fig('bt_a_d2', '07-02 a) nach −11, −12') + fig('bt_b_d1', '07-02 b) nach −10') + fig('bt_b_d2', '07-02 b) nach −9') + fig('bt_c_d1', '07-02 c) nach −6 (Ausgleichen)') + fig('bt_c_d2', '07-02 c) nach −5') + '</div>'
};
const LT = 'Lerntool/';
const toolLink = (href, label) => '<a class="toollink" href="' + LT + href + '">⚙ ' + label + ' im Lerntool</a>';
const simLabel = { btree: 'B-Baum-Simulator', ra: 'Relationenalgebra-Labor', fd: 'FD- & Normalform-Werkstatt', er: 'ER → Relationen', join: 'JOIN-Visualisierer', ta: 'Transaktionen Schritt für Schritt' };

function station(s, n) {
  let h = '<section class="aufgabe" id="' + s.id + '">';
  h += '<div class="a-head"><div class="a-num">' + n + '</div><div class="a-titles"><div class="ey">' + esc(s.ref || '') + '</div><h2>' + fmt(s.title) + '</h2></div></div>';
  if (s.worum) h += '<div class="erklaer"><div class="ico">💡</div><div class="body">' + [].concat(s.worum).map(p => '<p>' + fmt(p) + '</p>').join('') + '</div></div>';
  [].concat(s.g || []).forEach(g => { if (SVG[g]) h += fig(g, esc(D.g[g].title || '')); });
  h += '<div class="safe solo"><div class="safe-head"><span>✎</span> Klausur-Safe · ' + fmt(s.title) + '</div><div class="safe-body">' + ul(s.safe) + '</div></div>';
  if (EXTRA[s.id]) h += EXTRA[s.id];
  (s.blocks || []).forEach(b => {
    const body = b.html ? b.html : '<p>' + fmt(b.t || '') + '</p>';
    if (b.k === 'bsp') h += '<div class="beispiel"><div class="b-head">▶ ' + fmt(b.h || 'Beispiel') + '</div><div class="b-body">' + body + '</div></div>';
    else if (b.k === 'warn') h += '<div class="achtung"><b>' + fmt(b.h || 'Achtung') + ':</b> ' + body + '</div>';
    else h += '<div class="ref">' + (b.h ? '<span class="rname">' + fmt(b.h) + '</span>' : '') + body + '</div>';
  });
  if (s.merke) h += '<div class="note-box merke"><div class="nh">Merksatz</div><p>' + fmt(s.merke) + '</p></div>';
  [].concat(s.falle || []).forEach(f => { h += '<div class="achtung"><b>Prüfungsfalle:</b> ' + fmt(f) + '</div>'; });
  if (s.verben && s.verben.length) h += '<div class="note-box"><div class="nh">Formulierungshilfen</div><p>' + s.verben.map(([, satz]) => fmt(satz)).join(' · ') + '</p></div>';
  const links = (s.sims || []).map(id => toolLink('#/sim/' + id, simLabel[id] || id));
  links.push(toolLink('#/station/' + s.id, 'Thema lernen und üben'));
  h += '<p class="links">' + links.join(' ') + '</p>';
  return h + '</section>';
}

let body = '', nav = '';
D.teile.forEach(t => {
  const sts = D.stations.filter(s => s.teil === t.id);
  nav += '<a class="part-card" href="#' + t.id + '"><span class="k">Teil ' + t.nr + '</span><b>' + esc(t.title) + '</b><span>' + esc(t.lead) + '</span></a>';
  body += '<header class="teil" id="' + t.id + '"><p class="eyebrow">Teil ' + t.nr + ' von ' + D.teile.length + '</p><h1>Datenbanken<span class="sub">' + esc(t.title) + '</span></h1><p class="tag">' + esc(t.lead) + '</p></header>';
  body += '<nav class="toc" aria-label="Stationen Teil ' + t.nr + '"><h3>Stationen Teil ' + t.nr + '</h3><ol>' + sts.map(s => '<li><a href="#' + s.id + '">' + fmt(s.title) + '</a></li>').join('') + '</ol></nav>';
  sts.forEach((s, i) => { body += station(s, i + 1); });
});
nav += '<a class="part-card" href="#klausur"><span class="k">Teil 7</span><b>Klausur vom letzten Jahr</b><span>Sechs Aufgaben mit Musterlösung und Punkteraster</span></a>';

// Klausur
body += '<header class="teil" id="klausur"><p class="eyebrow">Teil 7</p><h1>Klausur<span class="sub">vom letzten Jahr</span></h1><p class="tag">80 Minuten, sechs Aufgaben – jede entspricht genau einer Übungsaufgabe. Punkte sind geschätzt (≈ 1 Punkt pro Minute).</p></header>';
D.klausur.forEach(k => {
  body += '<section class="aufgabe" id="k' + k.nr + '"><div class="a-head"><div class="a-num">A' + k.nr + '</div><div class="a-titles"><div class="ey">' + k.pts + ' Punkte (geschätzt)</div><h2>' + fmt(k.short) + '</h2></div></div>';
  body += '<div class="ref aufg"><span class="rname">Aufgabenstellung</span>' + fmt(k.q) + '</div>';
  if (k.fig) [].concat(k.fig).forEach(g => { body += fig(g, esc(D.g[g].title || '')); });
  body += '<div class="beispiel"><div class="b-head">▶ Musterlösung</div><div class="b-body">' + (Array.isArray(k.muster) ? ul(k.muster) : fmt(k.muster)) + '</div></div>';
  body += '<div class="note-box"><div class="nh">Punkteraster (geschätzt)</div><ul>' + k.rubric.map(([t, p]) => '<li>' + fmt(t) + ' <b>(' + String(p).replace('.', ',') + ')</b></li>').join('') + '</ul></div>';
  body += '<p class="links">' + (k.tool ? toolLink(k.tool[0], k.tool[1]) + ' ' : '') + toolLink('#/klausur', 'Klausur auf Zeit schreiben') + '</p></section>';
});

// Spickzettel
body += '<header class="teil" id="spick"><p class="eyebrow">Zum Schluss</p><h1>Spickzettel<span class="sub">alles auf einen Blick</span></h1></header><section class="spick">';
D.teile.forEach(t => (D.spick[t.id] || []).forEach(g => { body += '<div class="safe solo"><div class="safe-head">Teil ' + t.nr + ' · ' + esc(g.h) + '</div><div class="safe-body">' + ul(g.items) + '</div></div>'; }));
body += '<h3>SQL (MySQL)</h3><div class="tblwrap"><table class="t"><tr><th>Syntax</th><th>macht</th><th>Beispiel / Hinweis</th></tr>' + D.befehle.map(r => '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + fmt(r[1]) + '</td><td>' + fmt(r[2]) + '</td></tr>').join('') + '</table></div>';
body += '<h3>Symbole und Notationen</h3><div class="tblwrap"><table class="t"><tr><th>Zeichen</th><th>Bedeutung</th></tr>' + D.bruecken.map(r => '<tr><td>' + r[0] + '</td><td>' + fmt(r[1]) + '</td></tr>').join('') + '</table></div></section>';

const css = read('guide/guide.css');
const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Datenbanken · Klausur-Guide</title>
<meta name="description" content="Zusammenfassung Relationale Datenbanken (Prof. Paar, DHSN): Grundlagen, ER-Modell, Relationenalgebra, ER-Abbildung, Normalformen, SQL, Transaktionen, B-Bäume – mit Musterlösungen zur Klausur vom letzten Jahr.">
<link rel="icon" href="../../../../favicon.svg" type="image/svg+xml">
<!--
  GENERIERTE DATEI – nicht von Hand bearbeiten.
  Quelle: ./Lerntool/tools/src (dieselben Inhalte wie das Lerntool), bauen mit:  node Lerntool/tools/guide.mjs
-->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body>
<div class="toolbar">
  <a class="back" href="../../../../">&larr; Archiv</a>
  <span class="brand">Datenbanken &middot; Klausur-Guide</span>
  <span class="tbtns"><a class="ltbtn" href="Lerntool/">Interaktives Lerntool &rarr;</a><button class="printbtn" onclick="window.print()">Als PDF speichern / drucken</button></span>
</div>
<div class="wrap">
  <header class="cover">
    <p class="eyebrow">Relationale Datenbanken &middot; Prof. Dr. Alexander Paar &middot; DHSN</p>
    <h1>Klausur-Guide<span class="sub">Datenbanken komplett</span></h1>
    <p class="tag">Alle sieben Vorlesungen in einem Dokument, sortiert nach den sechs Aufgabentypen der Klausur vom letzten Jahr – mit Musterlösungen zu allen Übungen, die dort drankamen.</p>
  </header>
  <nav class="parts" aria-label="Teile">${nav}</nav>
  <div class="legend">
    <div class="chip a"><span class="lbl"><span class="dot"></span>Erklärkasten</span><p>Worum geht es und warum? Erst verstehen, dann merken.</p></div>
    <div class="chip k"><span class="lbl"><span class="dot"></span>Klausur-Safe</span><p>Diese Stichpunkte musst du können – Definitionen, Regeln, Ergebnisse.</p></div>
    <div class="chip b"><span class="lbl"><span class="dot"></span>Beispiel</span><p>Übungsaufgabe aus der Vorlesung, vollständig gelöst.</p></div>
  </div>
  <section class="vorwort">
    <h2>Vorwort</h2>
    <p><strong>So war die Klausur aufgebaut:</strong> 80 Minuten, sechs Aufgaben, jede genau eine Übung aus den Folien: <strong>1)</strong> ER-Diagramm erstellen (02-01) · <strong>2)</strong> Relationenalgebra rechnen – Projektion, Verbund, Vereinigung, Differenz (03-02) · <strong>3)</strong> gegebenes ER-Diagramm in ein minimales Schema transformieren (04-04) · <strong>4)</strong> Entwurf und Normalformen (04-05) · <strong>5)</strong> B-Baum aufbauen und ein bis drei Elemente löschen (07-01, 07-02) · <strong>6)</strong> Schema in SQL anlegen (05-02).</p>
    <p><strong>Was das heißt:</strong> Fast alles ist <strong>Handwerk</strong>. Wer die sechs Übungen sicher rechnen kann, hat die Klausur. Theorie (DBMS, 3-Ebenen-Architektur, Transaktionen) ist hier trotzdem vollständig drin – für Verständnis und für den Fall, dass dieses Jahr eine Wissensfrage dazukommt.</p>
    <p><strong>Üben:</strong> Im <a href="Lerntool/">interaktiven Lerntool</a> gibt es zu jeder Aufgabe ein Werkzeug: B-Baum-Simulator mit Abfragemodus, Relationenalgebra-Labor mit allen Zwischenergebnissen, Normalform-Werkstatt, ER-Abbildungsregeln, Karteikarten und den Klausursimulator mit 80-Minuten-Uhr.</p>
    <p class="muted">Erstellt aus den Vorlesungsfolien 01–07. Punkteverteilung geschätzt, alles ohne Gewähr.</p>
  </section>
  ${body}
  <footer><span>Datenbanken &middot; Klausur-Guide</span><span>Von Studis für Studis &middot; ohne Gewähr</span></footer>
</div>
</body>
</html>
`;
const out = join(here, '..', '..', 'index.html');
writeFileSync(out, html);
console.log('✓ ' + out + ' (' + Math.round(html.length / 1024) + ' KB, ' + D.stations.length + ' Stationen, ' + D.klausur.length + ' Klausuraufgaben)');
