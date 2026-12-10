/* =====================================================================
   00-config.js · Alles, was dieses Lerntool vom Schwester-Tool unterscheidet.
   Die übrigen App-Dateien (00-core, 10-dnd, 20-graphic, 30-exercises,
   50-views, 55-progress, 70-cards, 99-boot, style.css) sind in beiden
   Lerntools identisch und werden 1:1 kopiert.
   ===================================================================== */
const CFG = {
  id: 'opsy',
  key: 'timberborn.opsy-lerntool.v1',
  themeKey: 'timberborn.opsy-lerntool.theme',
  exportName: 'opsy-lerntool-fortschritt',
  fach: 'Betriebssysteme',
  eyebrow: '5CS-OPSY-30',
  intro: 'Kurz erklärt lernen, mit Karteikarten wiederholen, mit interaktiven Aufgaben und Abläufen üben und am Ende die Übungsklausur schreiben. Dein Fortschritt bleibt in diesem Browser.',
  klausurName: 'Übungsklausur 30.11.2026',
  klausurKurz: '150 min · Theorie + Praxis',
  klausurInfo: '**150 Minuten**: **120 min Theorie** (A1–A15) und **30 min Windows-Fallstudie** (A16–A18). Antworten stichpunktartig in Word/Text. Faustregel: **Fachbegriff + erklärender Halbsatz ≈ 1 Punkt** – genau das trainieren die Fachverben.',
  spickPlaceholder: 'Filtern, z. B. „MMU“, „RAID“, „fsutil“ …',
  spickTables: [
    { h: 'Befehle und Konsolen', cols: ['Befehl', 'öffnet / zeigt', 'wofür'], data: 'befehle', code: true },
    { h: 'Theorie ↔ Praxis: Brücken für Begründungen', cols: ['Praxis', 'Theorie'], data: 'bruecken' }
  ],
  simsKurz: 'Scheduling, Prozesszustände, Paging, Clock, Ursache → Wirkung'
};
