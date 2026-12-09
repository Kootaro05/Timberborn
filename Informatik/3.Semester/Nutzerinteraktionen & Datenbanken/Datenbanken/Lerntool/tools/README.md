# Datenbanken-Lerntool – Quellen

`../index.html` (Lerntool) und `../../index.html` (Zusammenfassung/Klausur-Guide) sind **generiert** – beide aus denselben Inhalten. Nicht direkt bearbeiten.

```bash
node tools/build.mjs          # prüft alle Inhalte und baut ../index.html (Lerntool)
node tools/build.mjs --check  # nur prüfen
node tools/guide.mjs          # baut ../../index.html (Zusammenfassung)
```

| Ordner | Inhalt |
|---|---|
| `src/data/teil1.js` … `teil6.js` | Stationen, Grafiken, Übungen, Spickzettel je Teil (ER, Algebra, Abbildung, Normalformen, SQL/Transaktionen, B-Bäume) |
| `src/data/klausur.js` | Klausur vom letzten Jahr A1–A6: Text, Musterlösung, Punkteraster (Punkte geschätzt) |
| `src/data/spick.js` | Symboltabelle + Erklärungen zu Auswahlfragen aus Teil 1/2 |
| `src/app/35-btree.js` | B-Baum der Ordnung m wie in VL 07 (Split, Ausgleichen, Vereinigung) – geprüft gegen die Lösungen 07-01/07-02 |
| `src/app/41–44-*.js` | Simulatoren: B-Baum, Relationenalgebra (Parser + Auswertung), FD/Normalformen, ER-Abbildung |
| `src/guide/` | CSS und exportierte SVGs für die Zusammenfassung |

Markup: `[[Fachverb]]`, `**fett**`, `` `code` ``. Intervalle wie `` `[0,*]` `` immer in Backticks (sonst kollidiert `*` mit Fett).
Übungstypen: `order`, `slots`, `buckets`, `cloze`, `mc`, `calc` (Generator `GEN.x` in `src/app`), `rapick` (Ergebnistupel ankreuzen), `free`.
Erklärungen bei falschen Antworten: `why` (Text/Liste), bei `mc` `why[i]` je Option, bei `pairs` drittes Element, bei `buckets` `why: { Begriff: … }` bzw. `why` je Kategorie. Ohne Angabe sucht das Tool passende Klausur-Safe-Stichpunkte der Station („Nachlesen“).
Fortschritt: localStorage `timberborn.db-lerntool.v1`.
