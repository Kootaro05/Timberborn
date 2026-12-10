/* =====================================================================
   00-config.js · Alles, was dieses Lerntool vom Schwester-Tool unterscheidet.
   Die übrigen App-Dateien (00-core, 10-dnd, 20-graphic, 30-exercises,
   50-views, 55-progress, 70-cards, 99-boot, style.css) sind in beiden
   Lerntools identisch und werden 1:1 kopiert.
   ===================================================================== */
const CFG = {
  id: 'db',
  key: 'timberborn.db-lerntool.v1',
  themeKey: 'timberborn.db-lerntool.theme',
  exportName: 'datenbanken-lerntool-fortschritt',
  fach: 'Datenbanken',
  eyebrow: 'Relationale Datenbanken · Prof. Paar',
  intro: 'Kurz erklärt lernen, mit Karteikarten wiederholen, mit interaktiven Aufgaben üben und am Ende die Probeklausur schreiben. Dein Fortschritt bleibt in diesem Browser.',
  klausurName: 'Klausur vom letzten Jahr',
  klausurKurz: '80 min · 6 Aufgaben',
  klausurInfo: '**80 Minuten**, sechs Aufgaben wie im letzten Jahr: **ER-Diagramm** · **Relationenalgebra rechnen** · **ER → minimales Schema** · **Normalformen** · **B-Baum aufbauen und löschen** · **Schema in SQL**. Fast alles ist Handwerk – üben statt auswendig lernen.',
  spickPlaceholder: 'Filtern, z. B. „BCNF“, „Split“, „foreign key“ …',
  spickTables: [
    { h: 'SQL auf einen Blick (MySQL)', cols: ['Syntax', 'macht', 'Beispiel / Hinweis'], data: 'befehle', code: true },
    { h: 'Symbole und Notationen', cols: ['Zeichen', 'Bedeutung'], data: 'bruecken' }
  ],
  simsKurz: 'B-Baum, Relationenalgebra, Normalformen, ER, JOIN, Transaktionen'
};
