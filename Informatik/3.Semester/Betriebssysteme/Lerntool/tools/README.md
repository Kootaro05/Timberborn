# OPSY-Lerntool – Quellen

`../index.html` ist **generiert** (self-contained, Hausstil, nur Google Fonts extern). Nicht direkt bearbeiten.

```bash
node tools/build.mjs          # prüft alle Inhalte und baut ../index.html
node tools/build.mjs --check  # nur prüfen
```

| Ordner | Inhalt |
|---|---|
| `src/data/teil1.js` | Teil 1 Computerarchitektur: Stationen, Grafiken, Übungen, Spickzettel |
| `src/data/teil2a.js`, `teil2b.js` | Teil 2 Betriebssysteme (inkl. Übung 1) |
| `src/data/teil3.js` | Teil 3 Windows Server, Befehlstabelle, Theorie ↔ Praxis |
| `src/data/klausur.js` | Übungsklausur 30.11.2026 A1–A18: Text, Musterlösung, Punkteraster |
| `src/data/spick.js` | Spickzettel Teil 2 |
| `src/data/erklaerungen.js` | Begründung je Antwortoption der Auswahlfragen (`why[i]`) |
| `src/app/45-ursache.js` | Ursache-Wirkung-Simulatoren (Memory Wall, Von-Neumann-Bus, Race Condition, Deadlock, Prioritätsinversion, Quantum, E/A, Seitenfehler, RISC) |
| `src/app/*.js` | Router/Speicher, Drag & Drop, SVG-Grafik-Engine, Übungs-Engines, Simulatoren, Klausurmodus |
| `src/style.css`, `src/template.html` | Hausstil und Seitengerüst |

Markup in Texten: `[[Fachverb]]`, `**fett**`, `` `code` ``, `2^32`.
Übungstypen: `order`, `slots` (Grafik mit `ans`-Knoten oder `pairs`), `buckets`, `cloze` (`{{wort|alternative}}`), `mc`, `calc` (Generator in `40-sims.js`), `free`.
Fortschritt liegt im localStorage unter `timberborn.opsy-lerntool.v1` (Export/Import im Dashboard).

Bei falschen Antworten zeigt jede Übung eine Auflösung: was du hattest, was richtig ist und warum (`why`, bei `pairs` ein drittes Element, sonst die passenden Klausur-Safe-Stichpunkte der Station unter „Nachlesen“).
