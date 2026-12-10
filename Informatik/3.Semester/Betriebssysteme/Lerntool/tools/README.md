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
Fortschritt liegt im localStorage unter `timberborn.opsy-lerntool.v1` (Export/Import im Dashboard).

Bei falschen Antworten zeigt jede Übung eine Auflösung: was du hattest, was richtig ist und warum (`why`, bei `pairs` ein drittes Element, sonst die passenden Klausur-Safe-Stichpunkte der Station unter „Nachlesen“).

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

**Aufgabentypen.** `mc`, `tf`, `cloze`, `slots` (Grafik mit `ans`-Knoten oder `pairs`), `buckets`, `order`, `bug`, `build`, `calc`.
- `tf`: `items: [{ s, ok, fix, why }]` – bei falschen Aussagen ist `fix` die richtige Fassung; bei ≥ 2 falschen Aussagen wählt man die Korrektur aus.
- `bug`: `lines: [...]`, `bad: { Zeilenindex: { fix, why } }`, optional `okwhy`, `code: false` für Text statt Code.
- `build`: `sol: [Bausteine]`, `extra: [Ablenker]`, optional `alt: [[…]]` (gleiche Bausteine, andere korrekte Reihenfolge).
- Schwierigkeit `lvl` 1–3 (sonst Vorgabe je Typ: Auswahl/Richtig-Falsch 1, Zuordnen/Ablauf 2, Rechnen/Bausteine 3).

Mobil: Grafiken passen sich der Breite an (Vergrößern als Vollbild), Grafik-Felder haben eine nummerierte Feldliste zum Antippen, zu breite Tabellen werden automatisch verdichtet bzw. als Karten gestapelt – kein seitliches Scrollen.
