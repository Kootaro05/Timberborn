/* =====================================================================
   Symbole/Notationen für den Spickzettel + Erklärungen zu Auswahlfragen
   aus Teil 1 und 2 (why[i] begründet Option i).
   ===================================================================== */
DATA.bruecken.push(
  ['π_X(r)', 'Projektion: Spalten X, Duplikate fallen weg'],
  ['σ_F(r)', 'Selektion: Tupel, die F erfüllen'],
  ['β_neu←alt(r)', 'Umbenennung eines Attributs'],
  ['r₁ ⋈ r₂', 'natürlicher Verbund über gleichnamige Attribute'],
  ['r₁ × r₂', 'kartesisches Produkt'],
  ['⟕ ⟖ ⟗', 'linker / rechter / voller äußerer Verbund (null für Partnerlose)'],
  ['∪ − ∩', 'Vereinigung / Differenz / Durchschnitt – nur bei gleichen Attributmengen'],
  ['X → Y', 'funktionale Abhängigkeit: X bestimmt Y'],
  ['X⁺', 'Attributhülle: alle von X bestimmten Attribute'],
  ['F⁺', 'Hülle der FD-Menge: alle ableitbaren FDs'],
  ['<u>A</u>', 'Primärschlüssel (unterstrichen); gestrichelt = partieller Schlüssel'],
  ['A → R', 'im Schema: Fremdschlüssel A verweist auf Relation R'],
  ['[min,max]', 'Intervallnotation an der Linie des Entity-Typs; * = beliebig viele'],
  ['m', 'Ordnung eines B-Baums: m…2m Schlüssel pro Seite (außer Wurzel)']
);

const WHY1 = {
  m_er_schwach: ['Stimmt: Er ist erst zusammen mit dem Schlüssel des identifizierenden Entity-Typs eindeutig (partieller Schlüssel).', 'Schwache Entity-Typen haben Attribute, z. B. den partiellen Schlüssel.', 'Im Gegenteil: Sie hängen an einer identifizierenden Beziehung.', 'Optionale Attribute gibt es bei jedem Entity-Typ – das macht ihn nicht schwach.'],
  m_er_bank: ['Stimmt: Kontonummern sind nur innerhalb einer Bank eindeutig → Bank (BLZ/BIC) identifiziert mit.', 'Der Inhaber identifiziert das Konto nicht – ein Kunde kann viele Konten haben.', 'Buchungen hängen vom Konto ab, nicht umgekehrt.', 'Ohne Bank wäre die Kontonummer nicht eindeutig – also normalerweise schon abhängig.'],
  m_er_ternaer: ['Stimmt: Aus Kunde–Niederlassung, Kunde–Typ, Niederlassung–Typ lässt sich nicht rekonstruieren, welcher Typ an welcher Niederlassung bevorzugt wird.', 'Binäre Beziehungen sind der Normalfall.', 'Die Tabellenzahl ist kein Kriterium für die Semantik.', 'Auch binäre Beziehungen haben Kardinalitäten.'],
  m_not_dir: ['Stimmt: Ein Erzeuger nimmt an beliebig vielen produziert-Beziehungen teil – auch an keiner.', '[1,1] steht beim Wein: jeder Wein genau ein Erzeuger.', '„1“ steht in **Chen**-Notation beim Erzeuger – das ist die Gegenrichtung.', '„n“ steht in Chen beim Wein.'],
  m_du: ['Stimmt: Änderungen der internen Ebene (Dateien, Indexe) bleiben vor dem konzeptuellen Schema verborgen.', 'Logische Datenunabhängigkeit betrifft Änderungen am konzeptuellen Schema.', 'Referentielle Integrität betrifft Fremdschlüssel.', 'Serialisierbarkeit betrifft nebenläufige Transaktionen.'],
  m_vert: ['Stimmt: Nur über den Primärschlüssel lassen sich die Fragmente per Verbund verlustfrei zusammensetzen.', 'Fremdschlüssel reichen nicht, um die Teile einander zuzuordnen.', 'Ein Zeitstempel identifiziert kein Tupel.', 'Ohne gemeinsames identifizierendes Attribut entstehen beim Verbund falsche Kombinationen.'],
  m_codd: ['Stimmt: einheitliche, nichtredundante Verwaltung aller Daten.', 'Stimmt: Zugriff auf die Datenbankbeschreibung.', 'Stimmt: verschiedene Sichten auf den Bestand.', 'Stimmt: Änderungen als Einheit, Synchronisation konkurrierender Benutzer.', 'Stimmt: Wiederherstellung nach Systemfehlern.', 'Gehört nicht dazu – das macht der Compiler der Programmiersprache.'],
  m_ra_union: ['Stimmt: Vereinigung, Differenz und Durchschnitt setzen identische Attributmengen voraus (vereinigungsverträglich).', 'Bei verschiedenen Schemata wäre das Ergebnis keine Relation über einem Schema.', 'Ein gemeinsames Attribut ist die Voraussetzung für einen sinnvollen **Verbund**, nicht für ∪.', 'Die Tupelanzahl spielt keine Rolle.'],
  m_ra_omega: ['Stimmt.', 'Stimmt.', 'Stimmt.', 'Stimmt: Umbenennung gehört zur Basis.', 'Stimmt.', 'Stimmt.', '∩ ist herleitbar: r₁ − (r₁ − r₂) – darum nicht in Ω.', '× ist ein Verbund ohne gemeinsame Attribute (ggf. nach β) – nicht in Ω.'],
  m_ra_inter: ['Stimmt: Was in r₁, aber nicht in r₂ liegt, wird aus r₁ entfernt – übrig bleibt der Schnitt.', 'Das ergibt einfach r₁.', 'Das ist immer leer.', 'Der Verbund entspricht dem Schnitt nur bei gleichen Schemata.'],
  m_ra_prod: ['Stimmt: Ohne gemeinsame Attribute passt jedes Tupel zu jedem → R × S.', 'Leer wäre es nur, wenn R oder S leer ist.', 'Das gilt nur für R ⋈ R.', 'Der Verbund ist für beliebige Schemata definiert.'],
  m_key: ['Stimmt: identifiziert eindeutig und ist minimal (ein Attribut).', 'Stimmt: laut Aufgabe identifizierend und keines der drei Attribute ist entbehrlich.', 'Nicht identifizierend – zwei Weingüter können gleichen Namen und Jahrgang haben.', 'Identifizierend, aber nicht minimal: Name ist überflüssig → Superschlüssel, kein Kandidat.']
};
for (const id in WHY1) if (DATA.ex[id]) DATA.ex[id].why = WHY1[id];
