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
Erklärungen bei falschen Antworten: `why` (Text/Liste), bei `mc` `why[i]` je Option, bei `pairs` drittes Element, bei `buckets` `why: { Begriff: … }` bzw. `why` je Kategorie. Ohne Angabe sucht das Tool passende Klausur-Safe-Stichpunkte der Station („Nachlesen“).
Fortschritt: localStorage `timberborn.db-lerntool.v1`.

## Aufbau (v2): vier Bereiche

| Bereich | Route | Inhalt |
|---|---|---|
| Start | `#/` | Fortschritt je Teil (richtig/falsch/offen), „weiter, wo du warst“, Fehler wiederholen, schwierige und beherrschte Themen |
| 1 · Lernen | `#/lernen`, `#/station/…`, `#/spick` | Thema: Kurz erklärt → Grafik → Das Wichtigste → Beispiel → **Merksatz** → **Prüfungsfalle** → Formulierungshilfen → verwandte Themen |
| 2 · Karteikarten | `#/karten` | Umdrehen, dann bewerten: Nicht gewusst · Unsicher · Gewusst (Leitner + Wiederholung in derselben Runde) |
| 3 · Üben | `#/ueben`, `#/ex/…`, `#/runde/…`, `#/sim` | Alle Aufgaben mit Filter (Thema, Schwierigkeit, Status), gemischte Runde, Fehler wiederholen, interaktive Abläufe |
| 4 · Probeklausur | `#/klausur` | unverändert die Klausur; dazu Übersicht bearbeitet/offen, Punkte, Note, Schwachstellen mit Links |

**Gemeinsame Dateien.** `src/app/00-core.js`, `10-dnd.js`, `20-graphic.js`, `30-exercises.js`, `50-views.js`, `55-progress.js`, `70-cards.js`, `99-boot.js` und `src/style.css` sind in beiden Lerntools (Betriebssysteme und Datenbanken) **identisch**. Änderungen in einem Tool machen und in das andere kopieren. Alles Toolspezifische steht in `src/app/00-config.js` (Speicherschlüssel, Titel, Texte), in den Simulatoren (`4x-*.js`) und in `60-exam.js`.

**Inhalte der v2.**
- `src/data/lernen.js` – `LERN({ stationId: { merke, falle, siehe, sims } })`: Merksatz, Prüfungsfalle(n) und Querverweise je Thema.
- `src/data/uebungen.js` – neue Aufgaben: `tf` (Richtig/Falsch mit Korrektur), `bug` (Fehler finden), `build` (aus Bausteinen zusammensetzen), Szenarien (`mc` mit `ctx`, `lvl: 3`).
- Freitextaufgaben (`type: 'free'`) sind keine Übungen mehr: Sie werden automatisch zu **Prüfungsfragen-Karteikarten** (`DATA.fragen`). Nur Klausuraufgaben bleiben Freitext – mit Punkteraster.

**Aufgabentypen.** `mc`, `tf`, `cloze`, `slots` (Grafik mit `ans`-Knoten oder `pairs`), `buckets`, `order`, `bug`, `build`, `calc`, `rapick`.
- `tf`: `items: [{ s, ok, fix, why }]` – bei falschen Aussagen ist `fix` die richtige Fassung; bei ≥ 2 falschen Aussagen wählt man die Korrektur aus.
- `bug`: `lines: [...]`, `bad: { Zeilenindex: { fix, why } }`, optional `okwhy`, `code: false` für Text statt Code.
- `build`: `sol: [Bausteine]`, `extra: [Ablenker]`, optional `alt: [[…]]` (gleiche Bausteine, andere korrekte Reihenfolge).
- Schwierigkeit `lvl` 1–3 (sonst Vorgabe je Typ: Auswahl/Richtig-Falsch 1, Zuordnen/Ablauf 2, Rechnen/Bausteine 3).

Mobil: Grafiken passen sich der Breite an (Vergrößern als Vollbild), Grafik-Felder haben eine nummerierte Feldliste zum Antippen, zu breite Tabellen werden automatisch verdichtet bzw. als Karten gestapelt – kein seitliches Scrollen.
