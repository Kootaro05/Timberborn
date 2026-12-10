/* =====================================================================
   uebungen.js · Aufgaben der v2: Richtig/Falsch mit Korrektur (tf),
   Fehler finden (bug), SQL/Algebra aus Bausteinen (build) und Szenarien.
   Sie ersetzen die früheren Freitextaufgaben (die als Prüfungsfragen-
   Karteikarten erhalten bleiben) – alles ist im Tool auswertbar.
   ===================================================================== */

/* ---------- Teil 1 · Grundlagen & ER ---------- */
X({ id: 'tf_dbms', type: 'tf', st: 't1-dbms', also: ['t1-3eb'], title: 'DBMS, Dateien und Datenunabhängigkeit', items: [
  { s: 'Ein Datenbanksystem besteht aus DBMS und Datenbank.', ok: true, why: 'DBS = DBMS + DB.' },
  { s: 'Dateisystem und DBMS bieten beide persistente Speicherung und Zugriffsrechte.', ok: true, why: 'Das haben beide gemeinsam – dazu Katalog/Verzeichnis und Puffer.' },
  { s: 'Auch ein Dateisystem kennt die Struktur der Daten und prüft Fremdschlüssel.', ok: false, fix: 'Nur das **DBMS** kennt über das Schema die Struktur und prüft **Integritätsbedingungen** wie Fremdschlüssel.', why: 'Für das Dateisystem ist eine Datei nur eine Folge von Bytes.' },
  { s: 'Transaktionen mit Mehrbenutzersynchronisation und Recovery bietet erst das DBMS.', ok: true, why: 'Dateisysteme sperren höchstens ganze Dateien und kennen kein „ganz oder gar nicht“ über mehrere Änderungen.' },
  { s: 'Ein neuer Index ändert das konzeptuelle Schema.', ok: false, fix: 'Ein neuer Index ändert nur das **interne** Schema – das ist **physische** Datenunabhängigkeit.', why: 'Anwendungen und Gesamtschema merken davon nichts.' }
] });
X({ id: 'tf_er', type: 'tf', st: 't1-er', also: ['t1-kard', 't1-not'], title: 'ER-Modell und Kardinalitäten', items: [
  { s: 'Beziehungstypen werden als Raute gezeichnet.', ok: true, why: 'Entity-Typ = Rechteck, Attribut = Oval.' },
  { s: 'Auch Beziehungstypen können Attribute haben.', ok: true, why: 'z. B. Franchise an der Beziehung „hat“.' },
  { s: '`[0,*]` an der Linie zu Erzeuger heißt: Jeder Erzeuger produziert mindestens einen Wein.', ok: false, fix: '`[0,*]` heißt: Ein Erzeuger produziert **beliebig viele** Weine, auch **keinen** (optional).', why: 'Das Minimum 0 bedeutet optionale Teilnahme; mindestens einer wäre `[1,*]`.' },
  { s: 'Eine dreistellige Beziehung lässt sich immer verlustfrei durch drei binäre ersetzen.', ok: false, fix: 'Eine dreistellige Beziehung lässt sich **nicht** verlustfrei durch drei binäre ersetzen.', why: 'Welche Kombination der drei zusammengehört, geht verloren.' },
  { s: 'Kardinalitäten sind Integritätsbedingungen.', ok: true, why: 'Sie legen fest, welche Datenbankzustände erlaubt sind.' }
] });
X({ id: 'tf_weak', type: 'tf', st: 't1-weak', also: ['t3-spez'], title: 'Schwache Entities und IST-Beziehung', items: [
  { s: 'Ein schwacher Entity-Typ wird mit doppeltem Rechteck gezeichnet.', ok: true, why: 'Die identifizierende Beziehung bekommt eine Doppelraute.' },
  { s: 'Der partielle Schlüssel identifiziert ein schwaches Entity allein eindeutig.', ok: false, fix: 'Der partielle Schlüssel ist nur **zusammen mit dem Schlüssel des starken Entity-Typs** eindeutig.', why: 'Auto 7 gibt es in jeder Niederlassung.' },
  { s: 'Der partielle Schlüssel wird gestrichelt unterstrichen.', ok: true, why: 'Notation nach Elmasri/Navathe.' },
  { s: 'Bei der IST-Beziehung hat die Unterklasse mehr Entities als die Oberklasse.', ok: false, fix: 'Die Unterklasse hat **weniger** Entities, aber **mehr** Attribute.', why: 'Jeder Schaumwein ist ein Wein, nicht umgekehrt.' }
] });

/* ---------- Teil 2 · Relationenmodell & Algebra ---------- */
X({ id: 'tf_key', type: 'tf', st: 't2-key', also: ['t2-begr'], title: 'Relationen und Schlüssel', items: [
  { s: 'Eine Relation enthält keine doppelten Tupel.', ok: true, why: 'Sie ist eine Menge.' },
  { s: 'Jeder Superschlüssel ist auch ein Schlüsselkandidat.', ok: false, fix: 'Ein **Schlüsselkandidat** ist ein **minimaler** Superschlüssel; nicht jeder Superschlüssel ist minimal.', why: '{WeinID, Name} identifiziert eindeutig, aber Name ist überflüssig.' },
  { s: 'Ein Fremdschlüssel verweist auf einen Schlüssel einer (anderen) Relation.', ok: true, why: 'Seine Werte müssen dort vorkommen (referentielle Integrität).' },
  { s: 'Der Primärschlüssel darf null sein, wenn er nicht gebraucht wird.', ok: false, fix: 'Ein Primärschlüssel ist immer **not null** und eindeutig.', why: 'Sonst könnte er Tupel nicht identifizieren.' },
  { s: 'Tupel und Attribute haben in einer Relation keine feste Reihenfolge.', ok: true, why: 'Ein Tupel ist formal eine Abbildung Attributname → Wert.' }
] });
X({ id: 'tf_ra', type: 'tf', st: 't2-ops', also: ['t2-menge', 't2-join'], title: 'Operatoren der Relationenalgebra', items: [
  { s: 'Die Selektion σ wählt Zeilen aus, die Projektion π Spalten.', ok: true, why: 'σ schneidet waagerecht, π senkrecht.' },
  { s: 'Nach einer Projektion hat das Ergebnis immer gleich viele Tupel wie vorher.', ok: false, fix: 'Nach einer Projektion können Tupel **zusammenfallen** – Duplikate fallen weg, das Ergebnis kann **weniger** Tupel haben.', why: 'Die Relation ist eine Menge.' },
  { s: 'Vereinigung und Differenz gehen nur bei gleichen Attributmengen.', ok: true, why: 'Sonst erst mit π und β angleichen.' },
  { s: 'R × S hat |R| + |S| Tupel.', ok: false, fix: 'R × S hat **|R| · |S|** Tupel.', why: 'Jedes Tupel von R wird mit jedem von S kombiniert.' },
  { s: 'Der Durchschnitt lässt sich mit der Differenz ausdrücken: R ∩ S = R − (R − S).', ok: true, why: 'Deshalb gehört ∩ nicht zu den Grundoperationen.' }
] });
X({ id: 'tf_join', type: 'tf', st: 't2-join', also: ['t5-query'], title: 'Verbunde', items: [
  { s: 'Der natürliche Verbund verknüpft über alle gleichnamigen Attribute.', ok: true, why: 'Nicht nur über eins – über alle gemeinsamen.' },
  { s: 'Beim linken äußeren Verbund bleiben auch partnerlose Tupel der rechten Relation erhalten.', ok: false, fix: 'Beim **linken** äußeren Verbund bleiben partnerlose Tupel der **linken** Relation erhalten.', why: 'Rechts fehlende Werte werden mit null aufgefüllt.' },
  { s: 'Haben R und S keine gemeinsamen Attribute, gilt R ⋈ S = R × S.', ok: true, why: 'Es gibt keine Bedingung, also passt jedes Paar.' },
  { s: 'π_R(R ⋈ S) ergibt immer wieder genau R.', ok: false, fix: 'Es gilt nur **π_R(R ⋈ S) ⊆ R** – partnerlose Tupel von R fehlen.', why: 'Die Projektion ist keine Umkehrung des Verbunds.' },
  { s: 'In SQL entspricht `left join … on …` dem linken äußeren Verbund.', ok: true, why: 'Partnerlose linke Zeilen bekommen NULL in den rechten Spalten.' }
] });

/* ---------- Teil 3 · ER → Relationen ---------- */
X({ id: 'tf_abb', type: 'tf', st: 't3-kard', also: ['t3-regeln', 't3-spez'], title: 'ER-Diagramm in Relationen abbilden', items: [
  { s: 'Bei einer n:m-Beziehung bilden beide Primärschlüssel zusammen den Schlüssel der Beziehungsrelation.', ok: true, why: 'Jedes Entity darf mehrfach vorkommen, erst das Paar ist eindeutig.' },
  { s: 'Bei 1:n wird der Schlüssel der `[_,*]`-Seite Schlüssel der Beziehung.', ok: false, fix: 'Bei 1:n wird der Schlüssel der **`[_,1]`-Seite** Schlüssel der Beziehung.', why: 'Diese Seite kommt höchstens einmal vor – ihr Schlüssel ist also eindeutig.' },
  { s: 'Eine Beziehung mit `[1,1]`-Seite kann in deren Relation verschmolzen werden.', ok: true, why: 'Der Fremdschlüssel wandert in diese Relation, not null.' },
  { s: 'Bei rekursiven Beziehungen werden die Schlüssel umbenannt (z. B. von, nach).', ok: true, why: 'Sonst hätte die Relation zweimal dasselbe Attribut.' },
  { s: 'Die identifizierende Beziehung eines schwachen Entity-Typs wird eine eigene Relation.', ok: false, fix: 'Sie wird **immer mit der schwachen Seite verschmolzen**; der Schlüssel des starken Typs wird Teil des Schlüssels.', why: 'Die schwache Seite ist `[1,1]` – eine eigene Relation wäre redundant.' }
] });

/* ---------- Teil 4 · FDs & Normalformen ---------- */
X({ id: 'tf_0403', type: 'tf', st: 't4-key', also: ['t4-fd'], lvl: 3, title: '04-03: Hülle und Schlüssel prüfen', ctx: 'F = {A → D, AB → DE, CE → G, E → H, H → D} über ABCDEGH', items: [
  { s: 'AB⁺ = ABDEH.', ok: true, why: 'AB → DE, E → H, A → D → ABDEH.' },
  { s: 'AB → BH ist nicht ableitbar, weil H in keiner FD mit AB vorkommt.', ok: false, fix: 'AB → BH **ist** ableitbar, weil {B, H} ⊆ AB⁺ = ABDEH.', why: 'Über E → H kommt H in die Hülle – auf direkte FDs kommt es nicht an.' },
  { s: 'ABC⁺ enthält alle Attribute ABCDEGH.', ok: true, why: 'ABDEH ∪ C, dann CE → G.' },
  { s: 'ABC ist ein Schlüssel, weil A, B und C auf keiner rechten Seite stehen.', ok: true, why: 'Keines kann durch andere bestimmt werden → keins entbehrlich → minimal.' },
  { s: 'C ist ein Nicht-Primattribut.', ok: false, fix: 'C ist ein **Primattribut**, weil es im Schlüssel ABC vorkommt.', why: 'Primattribut = Teil irgendeines Schlüssels.' }
] });
X({ id: 'tf_nf', type: 'tf', st: 't4-nf3', also: ['t4-nf12', 't4-anom'], title: 'Normalformen und Anomalien', items: [
  { s: '2NF verbietet partielle Abhängigkeiten von Nicht-Primattributen.', ok: true, why: 'Kein Nicht-Primattribut darf von einem echten Teil eines Schlüssels abhängen.' },
  { s: 'Hat ein Schema nur einelementige Schlüssel, ist es in 1NF automatisch auch in 2NF.', ok: true, why: 'Ein einzelnes Attribut hat keinen echten Teil.' },
  { s: '3NF ist erfüllt, sobald es keine partiellen Abhängigkeiten gibt.', ok: false, fix: '3NF verlangt zusätzlich: kein Nicht-Primattribut hängt **transitiv** vom Schlüssel ab.', why: 'Keine partiellen Abhängigkeiten ist nur die 2NF.' },
  { s: 'In BCNF muss jede linke Seite einer nicht-trivialen FD ein Superschlüssel sein.', ok: true, why: 'Strenger als 3NF, weil auch Primattribute geprüft werden.' },
  { s: 'Die Delete-Anomalie heißt: Ein Tupel lässt sich nicht löschen.', ok: false, fix: 'Delete-Anomalie heißt: Mit dem letzten Tupel geht **ungewollt eine weitere Information** verloren.', why: 'z. B. mit dem letzten Wein eines Weinguts auch dessen Region.' }
] });
X({ id: 'tf_0405', type: 'tf', st: 't4-a4', also: ['t4-nf12', 't4-nf3'], lvl: 3, title: '04-05: Aussagen prüfen', ctx: 'R(A, B, C, D, E, F) mit f₁: EF → A · f₂: F → D · f₃: C → B · f₄: E → BC', items: [
  { s: 'Der einzige Schlüssel ist EF.', ok: true, why: 'E und F stehen nie rechts, EF⁺ = ABCDEF.' },
  { s: 'R ist in 2NF, weil EF → A voll abhängig ist.', ok: false, fix: 'R ist **nicht** in 2NF: **F → D** und **E → BC** sind partielle Abhängigkeiten.', why: 'D, B, C hängen schon von einem Teil des Schlüssels ab.' },
  { s: 'Eine 2NF-Zerlegung ist R1(E, F, A), R2(F, D), R3(E, B, C).', ok: true, why: 'Partielle Abhängigkeiten in eigene Schemata ausgelagert.' },
  { s: 'R3(E, B, C) ist in 3NF.', ok: false, fix: 'R3 ist **nicht** in 3NF: **E → C → B** ist transitiv (C ↛ E).', why: 'Lösung: R3(E, C) und R4(C, B).' },
  { s: 'Das Tupel (a2, b1, c1, d2, e2, f1) erzeugt zu r(a1, b1, c1, d1, e1, f1) eine Insert-Anomalie.', ok: true, why: 'Neuer Schlüssel (e2, f1), aber F → D wird verletzt (f1 → d1 und d2).' }
] });
X({ id: 'tf_treu', type: 'tf', st: 't4-treu', also: ['t4-dekomp'], title: 'Abhängigkeits- und Verbundtreue', items: [
  { s: 'Verbundtreu heißt: Der Verbund der Teile ergibt genau wieder die Ausgangsrelation.', ok: true, why: 'Keine falschen Tupel kommen dazu (lossless join).' },
  { s: 'Eine Zerlegung in X₁, X₂ ist verbundtreu, wenn X₁ ∩ X₂ → X₁ oder X₁ ∩ X₂ → X₂ gilt.', ok: true, why: 'Die gemeinsamen Attribute bestimmen dann einen Teil vollständig.' },
  { s: 'BCNF lässt sich immer abhängigkeitstreu erreichen.', ok: false, fix: 'BCNF ist **nicht immer** abhängigkeitstreu erreichbar; **3NF** schon.', why: 'Beispiel Adresse(P, O, S, H) mit P → O, OSH → P.' },
  { s: 'Beim Dekompositionsverfahren ist die Reihenfolge der Abspaltungen egal.', ok: false, fix: 'Die **Reihenfolge zählt**: In falscher Reihenfolge geht die Abhängigkeitstreue verloren.', why: 'Region bleibt sonst in einem Schema, in dem Anbaugebiet → Region nicht mehr über einen Schlüssel prüfbar ist.' }
] });

/* ---------- Teil 5 · SQL & Transaktionen ---------- */
X({ id: 'tf_sql', type: 'tf', st: 't5-query', also: ['t5-ddl', 't5-dml'], title: 'SQL-Aussagen prüfen', items: [
  { s: '`select` entfernt Duplikate automatisch.', ok: false, fix: 'SQL arbeitet mit Multimengen; Duplikate entfernt erst **`distinct`**.', why: 'Anders als die Projektion in der Relationenalgebra.' },
  { s: '`having` filtert Gruppen, `where` filtert Zeilen vor der Gruppierung.', ok: true, why: 'Darum gehören Aggregatbedingungen ins `having`.' },
  { s: '`update Videothek set Name = \'Netflix\';` ändert nur eine Zeile.', ok: false, fix: 'Ohne `where` ändert `update` **alle** Zeilen der Tabelle.', why: 'SQL arbeitet mengenweise.' },
  { s: 'Eine Tabelle mit Fremdschlüssel kann erst angelegt werden, wenn die referenzierte Tabelle existiert.', ok: true, why: 'Darum Videothek → Inventar → Film.' },
  { s: '`like \'Ba%\'` findet alle Werte, die mit „Ba“ beginnen.', ok: true, why: '% steht für beliebig viele Zeichen, _ für genau eins.' }
] });
X({ id: 'tf_ta', type: 'tf', st: 't5-ta', title: 'Transaktionen', items: [
  { s: 'Atomarität heißt: Eine Transaktion wird ganz oder gar nicht ausgeführt.', ok: true, why: 'Nach einem Abbruch bleiben keine Zwischenzustände.' },
  { s: 'Während einer Transaktion dürfen Integritätsbedingungen kurzzeitig verletzt sein.', ok: true, why: 'Erst am Ende (commit) muss der Zustand konsistent sein.' },
  { s: 'Beim Dirty Read liest eine Transaktion Daten, die schon committet sind.', ok: false, fix: 'Beim Dirty Read liest eine Transaktion Daten, die **noch nicht committet** sind (und vielleicht zurückgesetzt werden).', why: 'Sie rechnet dann mit nie gültigen Werten.' },
  { s: '`serializable` verhindert auch Phantome.', ok: true, why: 'Die stärkste Isolationsstufe.' },
  { s: 'Durability heißt: Nebenläufige Transaktionen beeinflussen sich nicht.', ok: false, fix: 'Das ist **Isolation**; **Durability** heißt: die Wirkung einer erfolgreichen Transaktion bleibt dauerhaft.', why: 'Auch nach einem Systemabsturz.' }
] });

/* ---------- Teil 6 · B-Bäume ---------- */
X({ id: 'tf_btree', type: 'tf', st: 't6-def', also: ['t6-ins', 't6-del'], title: 'B-Baum-Regeln', items: [
  { s: 'Bei Ordnung m hat jede Seite außer der Wurzel m bis 2m Schlüssel.', ok: true, why: 'So bleiben die Seiten mindestens halb voll.' },
  { s: 'Verzweigungsgrad 3 bedeutet m = 3.', ok: false, fix: 'Verzweigungsgrad 3 bedeutet **m = 1** (1–2 Schlüssel, bis zu 3 Kinder).', why: 'Verzweigungsgrad = 2m + 1.' },
  { s: 'Beim Split wandert das mittlere Element in den Vater.', ok: true, why: 'Die anderen verteilen sich auf zwei Seiten.' },
  { s: 'B-Bäume wachsen an den Blättern in die Tiefe.', ok: false, fix: 'B-Bäume wachsen **an der Wurzel**: nur ein Wurzel-Split erhöht die Höhe.', why: 'Darum liegen alle Blätter immer auf derselben Ebene.' },
  { s: 'Hat der Nachbar bei einem Unterlauf genau m Schlüssel, werden die Seiten vereinigt.', ok: true, why: 'Sonst (mehr als m) wird ausgeglichen.' }
] });

/* ---------- Fehler finden ---------- */
X({ id: 'bug_ddl', type: 'bug', st: 't5-ddl', also: ['t5-a6'], lvl: 2, title: 'create table Inventar: zwei Fehler', ctx: 'Gegeben: `Videothek(Name varchar(100), Gruendungsdatum date)` mit Primärschlüssel Name.', lines: [
  'create table Inventar (',
  '  IID int not null,',
  '  Name int not null,',
  '  primary key (IID),',
  '  constraint FK_Inventar_Videothek foreign key (Name)',
  '    references Videothek(Gruendungsdatum)',
  ');'
], bad: {
  2: { fix: '  Name varchar(100) not null,', why: 'Ein Fremdschlüssel muss denselben Typ haben wie die referenzierte Spalte (varchar(100)).' },
  5: { fix: '    references Videothek(Name) on update cascade', why: 'Ein Fremdschlüssel verweist auf den **Primärschlüssel** (oder unique) – hier Name.' }
} });
X({ id: 'bug_having', type: 'bug', st: 't5-query', lvl: 2, title: 'Weingüter mit mehr als zwei Weinen: ein Fehler', lines: [
  'select Weingut, count(*) as Anzahl',
  'from WEINE',
  'where count(*) > 2',
  'group by Weingut;'
], bad: {
  2: { fix: 'having count(*) > 2   (nach group by)', why: 'Aggregatfunktionen sind im `where` nicht erlaubt; Gruppen filtert man mit `having`.' }
} });
X({ id: 'bug_join', type: 'bug', st: 't5-query', also: ['t2-join'], lvl: 3, title: '05-01: zwei Fehler in der Anfrage', ctx: '`ANGETRIEBEN_VON(AName, MTyp)` · `MOTORTYP(MTyp, Leistung, MArt)`. Gesucht: alle Automodelle, die mit mindestens 150 PS lieferbar sind – jedes nur einmal.', lines: [
  'select AName',
  'from ANGETRIEBEN_VON, MOTORTYP',
  'where Leistung >= 150;'
], bad: {
  0: { fix: 'select distinct AName', why: 'Ein Modell kann mehrere passende Motoren haben – ohne `distinct` erscheint es mehrfach.' },
  2: { fix: 'where ANGETRIEBEN_VON.MTyp = MOTORTYP.MTyp and Leistung >= 150;', why: 'Ohne Verbundbedingung entsteht das kartesische Produkt: jedes Modell wird mit jedem starken Motor kombiniert.' }
}, okwhy: { 1: 'Zwei Tabellen im from sind erlaubt – nur die Verbundbedingung fehlt.' } });
X({ id: 'bug_dml', type: 'bug', st: 't5-dml', also: ['t5-a6'], lvl: 2, title: '05-02 b/c: drei Fehler im Skript', lines: [
  "insert into Film (FID, Name, Dauer, IID) values (1, 'Star Trek: Insurrection', 103, 1);",
  "insert into Videothek (Name, Gruendungsdatum) values ('Blockbuster', '19.10.1985');",
  "insert into Inventar (IID, Name) values (1, 'Blockbuster');",
  "update Videothek set Name = 'Netflix';"
], bad: {
  0: { fix: 'Diese Zeile ans Ende verschieben – erst nach Videothek und Inventar einfügen.', why: 'Der Film referenziert Inventar 1, das zu diesem Zeitpunkt noch nicht existiert.' },
  1: { fix: "insert into Videothek (Name, Gruendungsdatum) values ('Blockbuster', '1985-10-19');", why: 'Datumswerte im ISO-Format YYYY-MM-DD angeben.' },
  3: { fix: "update Videothek set Name = 'Netflix' where Name = 'Blockbuster';", why: 'Ohne `where` würden alle Videotheken umbenannt.' }
} });
X({ id: 'bug_key', type: 'bug', st: 't4-key', also: ['t4-a4'], lvl: 2, code: false, title: 'Schlüssel von 04-05 bestimmen: zwei Fehler', ctx: 'R(A, B, C, D, E, F) mit f₁: EF → A · f₂: F → D · f₃: C → B · f₄: E → BC', lines: [
  'E und F stehen auf keiner rechten Seite → sie gehören in jeden Schlüssel.',
  'EF⁺: Start EF; f₁ liefert A, f₂ liefert D, f₄ liefert B und C.',
  'EF⁺ = ABCDEF → EF ist Superschlüssel.',
  'C steht nie links → C kann weggelassen werden, also ist EF minimal.',
  'Primattribute sind E, F und A.'
], bad: {
  3: { fix: 'Minimal, weil weder E⁺ noch F⁺ alle Attribute enthält – keins von beiden ist entbehrlich.', why: 'Minimalität prüft man, indem man Attribute aus dem **Schlüssel** weglässt; C gehört gar nicht dazu.' },
  4: { fix: 'Primattribute sind nur E und F.', why: 'A steht in keinem Schlüssel – es ist ein Nicht-Primattribut.' }
} });
X({ id: 'bug_bt', type: 'bug', st: 't6-ins', also: ['t6-a5'], lvl: 3, code: false, title: 'B-Baum (Verzweigungsgrad 3): zwei Fehler im Protokoll', prompt: 'Einfügen von 1, 12, 2, 11, 3 in einen leeren B-Baum mit Verzweigungsgrad 3 (m = 1, also 1–2 Schlüssel pro Seite).', lines: [
  '+1, +12: eine Seite [1 12].',
  '+2: [1 2 12] läuft über → Split, 2 wandert nach oben: 2 / 1 | 12.',
  '+11: 11 kommt in die Wurzel: [2 11] / 1 | 12.',
  '+3: Blatt [3 11 12] läuft über → Split, 11 wandert nach oben.',
  'Ergebnis: 2 11 / 1 | 3 | 12.',
  'Die Höhe ist durch den Split bei +3 gewachsen.'
], bad: {
  2: { fix: '+11: 11 wird ins Blatt einsortiert: 2 / 1 | 11 12.', why: 'Eingefügt wird **immer in ein Blatt**, nie direkt in eine innere Seite.' },
  5: { fix: 'Die Höhe bleibt gleich – nur ein Split der Wurzel erhöht die Höhe.', why: 'Bei +3 wurde ein Blatt gesplittet; die Wurzel [2 11] hat noch Platz.' }
} });

/* ---------- Bausteine: SQL und Relationenalgebra ---------- */
X({ id: 'bd_0501', type: 'build', st: 't5-query', also: ['t2-join'], lvl: 3, title: '05-01 in SQL: Modelle mit mindestens 150 PS', ctx: '`ANGETRIEBEN_VON(AName, MTyp)` · `MOTORTYP(MTyp, Leistung, MArt)`', prompt: 'Jedes Modell nur einmal.', sol: ['select', 'distinct', 'AName', 'from', 'ANGETRIEBEN_VON', 'inner join', 'MOTORTYP', 'on', 'ANGETRIEBEN_VON.MTyp = MOTORTYP.MTyp', 'where', 'Leistung >= 150', ';'], extra: ['group by', 'having', 'Leistung > 150', 'left join'], why: 'Verbund über MTyp, Selektion auf Leistung, `distinct` gegen doppelte Modelle. `> 150` wäre falsch: „mindestens“ heißt ≥.' });
X({ id: 'bd_ra0501', type: 'build', st: 't2-join', also: ['t5-query', 't2-ops'], lvl: 2, code: true, title: '05-01 in Relationenalgebra', ctx: '`ANGETRIEBEN_VON(AName, MTyp)` · `MOTORTYP(MTyp, Leistung, MArt)`', prompt: 'Alle Automodelle, die mit mindestens 150 PS lieferbar sind.', sol: ['π[AName]', '(', 'σ[Leistung ≥ 150]', '(', 'ANGETRIEBEN_VON', '⋈', 'MOTORTYP', ')', ')'], alt: [['π[AName]', '(', 'σ[Leistung ≥ 150]', '(', 'MOTORTYP', '⋈', 'ANGETRIEBEN_VON', ')', ')']], extra: ['×', 'π[Leistung]', '∪'], why: 'Erst verbinden (gemeinsames Attribut MTyp), dann Zeilen mit σ wählen, zuletzt mit π auf AName projizieren – π entfernt Duplikate automatisch. Der Verbund ist kommutativ.' });
X({ id: 'bd_group', type: 'build', st: 't5-query', lvl: 3, title: 'Weine je Weingut zählen', ctx: '`WEINE(WeinID, Name, Farbe, Jahrgang, Weingut)`', prompt: 'Anzahl der Weine je Weingut – nur Weingüter mit mehr als zwei Weinen, die meisten zuerst.', sol: ['select', 'Weingut,', 'count(*)', 'from', 'WEINE', 'group by', 'Weingut', 'having', 'count(*) > 2', 'order by', 'count(*)', 'desc', ';'], extra: ['where', 'asc', 'count(*) >= 2'], why: 'Gruppieren nach Weingut, Gruppen mit `having` filtern (nicht `where`), absteigend sortieren mit `desc`. „Mehr als zwei“ heißt > 2.' });
X({ id: 'bd_film', type: 'build', st: 't5-a6', also: ['t5-ddl'], lvl: 3, title: '05-02 a) Tabelle Film anlegen', ctx: '`Film(FID, Name, Dauer, IID → Inventar)` · `Inventar(IID int, Name varchar(100))`', prompt: 'Spalten in Schema-Reihenfolge, alle not null, benannter Fremdschlüssel.', sol: ['create table Film (', 'FID int not null,', 'Name varchar(200) not null,', 'Dauer int not null,', 'IID int not null,', 'primary key (FID),', 'constraint FK_Film_Inventar', 'foreign key (IID)', 'references Inventar(IID)', ');'], extra: ['references Inventar(Name)', 'IID varchar(100) not null,', 'unique (IID),'], why: 'Der Fremdschlüssel IID hat denselben Typ wie Inventar.IID (int) und verweist auf dessen Primärschlüssel.' });
X({ id: 'bd_left', type: 'build', st: 't2-join', also: ['t5-query'], lvl: 2, title: 'Alle Erzeuger – auch ohne Wein', ctx: '`ERZEUGER(Weingut, Anbaugebiet, Region)` · `WEINE(WeinID, Name, Farbe, Jahrgang, Weingut)`', prompt: 'Jedes Weingut mit seinen Weinen; Weingüter ohne Wein sollen mit NULL erscheinen.', sol: ['select', 'E.Weingut,', 'W.Name', 'from', 'ERZEUGER E', 'left join', 'WEINE W', 'on', 'E.Weingut = W.Weingut', ';'], extra: ['inner join', 'right join', 'where W.Name is not null'], why: '`left join` behält alle Zeilen der linken Tabelle (ERZEUGER); ein `inner join` würde Weingüter ohne Wein verlieren.' });
X({ id: 'bd_ljoin', type: 'build', st: 't2-join', lvl: 3, title: 'Linker äußerer Verbund mit Grundoperationen', ctx: 'R(A, B, C) · S(C, D, E)', prompt: 'Drücke R ⟕ S nur mit ⋈, −, π, ∪ und × aus.', sol: ['(R ⋈ S)', '∪', '(', '(R − π[A,B,C](R ⋈ S))', '×', '{(D: null, E: null)}', ')'], extra: ['∩', '(S − π[C,D,E](R ⋈ S))', '{(A: null, B: null)}'], why: 'Alle Tupel mit Partner (R ⋈ S) plus die partnerlosen R-Tupel, mit null auf das Schema ABCDE aufgefüllt – erst dadurch vereinigungsverträglich.' });

/* ---------- Szenarien ---------- */
X({ id: 'sz_anom', type: 'mc', st: 't4-anom', lvl: 2, title: 'Szenario: Der letzte Wein ist ausverkauft', ctx: 'In WEINE(WeinID, Name, Weingut, Anbaugebiet, Region) gibt es vom Weingut „Helena“ nur noch einen Wein. Er wird gelöscht. Danach weiß die Datenbank nicht mehr, dass „Napa Valley“ in „Kalifornien“ liegt.', prompt: 'Welche Anomalie ist das und was hilft?', o: [
  'Delete-Anomalie – Anbaugebiet → Region in eine eigene Relation auslagern (3NF)',
  'Update-Anomalie – Region bei allen Tupeln gleichzeitig ändern',
  'Insert-Anomalie – Weingut als Primärschlüssel wählen',
  'Keine Anomalie – gelöschte Daten sind immer weg'
], c: 0, why: [
  'Mit dem letzten Tupel geht ungewollt eine andere Information verloren. Die transitive Abhängigkeit WeinID → Anbaugebiet → Region gehört in ein eigenes Schema.',
  'Update-Anomalie wäre: Region nur bei einem Teil der Tupel geändert → Widerspruch.',
  'Insert-Anomalie wäre ein widersprüchliches Einfügen; die Schlüsselwahl löst die Redundanz nicht.',
  'Die Information über das Anbaugebiet sollte gar nicht am Wein hängen – das ist der Entwurfsfehler.'
] });
X({ id: 'sz_opt', type: 'mc', st: 't3-kard', also: ['t1-not'], lvl: 3, title: 'Szenario: Optionaler Dienstwagen', ctx: 'MITARBEITER `[0,1]` — fährt — `[0,1]` DIENSTWAGEN. Nicht jeder Mitarbeiter hat einen Dienstwagen, nicht jeder Wagen ist vergeben.', prompt: 'Welche Abbildung erhält die Informationskapazität?', o: [
  'Eigene Relation fährt(MID, Kennzeichen unique) – oder Fremdschlüssel Kennzeichen in MITARBEITER, aber nullable und unique',
  'Kennzeichen als Fremdschlüssel in MITARBEITER, not null',
  'MID als Fremdschlüssel in DIENSTWAGEN, not null',
  'fährt(MID, Kennzeichen) mit Schlüssel {MID, Kennzeichen}'
], c: 0, why: [
  '1:1 heißt: beide Schlüssel einzeln eindeutig. Weil beide Seiten optional sind, darf ein verschmolzener Fremdschlüssel nicht not null sein.',
  'not null würde jedem Mitarbeiter einen Wagen aufzwingen – das Diagramm sagt `[0,1]`.',
  'not null würde jeden Wagen vergeben – ebenfalls falsch.',
  'Schlüssel {MID, Kennzeichen} erlaubte n:m – ein Mitarbeiter könnte mehrere Wagen haben.'
] });
X({ id: 'sz_lost', type: 'mc', st: 't5-ta', lvl: 3, title: 'Szenario: Zwei Buchungen gleichzeitig', ctx: 'Kontostand 100 €. T1 liest 100, T2 liest 100. T1 schreibt 100 + 50 = 150 und committet. T2 schreibt 100 − 30 = 70 und committet. Endstand: 70 €.', prompt: 'Was ist passiert und was verhindert es?', o: [
  'Lost Update – Sperren nach dem Zwei-Phasen-Sperrprotokoll (oder serialisierbare Ausführung)',
  'Dirty Read – Isolationsstufe read committed',
  'Phantom – Index auf Kontonummer',
  'Kein Problem – der letzte Schreiber gewinnt korrekt'
], c: 0, why: [
  'Die Gutschrift von T1 wird von T2 überschrieben. Mit 2PL müsste T2 warten, bis T1 fertig ist, und läse dann 150 → 120 €.',
  'Beide lesen committete Werte (100) – kein Dirty Read.',
  'Phantome betreffen neu eingefügte Zeilen bei Mengenanfragen.',
  'Richtig wären 120 € – eine serielle Ausführung hätte das ergeben.'
] });
X({ id: 'sz_split', type: 'mc', st: 't6-ins', lvl: 2, title: 'Szenario: Blatt läuft über', ctx: 'B-Baum der Ordnung m = 2. Das Blatt [13 14 17 18] ist voll, der Vater hat noch Platz. Eingefügt wird 16.', prompt: 'Wie sieht es danach aus?', o: [
  'Blätter [13 14] und [17 18], 16 wandert in den Vater',
  'Blatt [13 14 16 17 18] – darf kurz 5 Schlüssel haben',
  'Blätter [13 14 16] und [17 18], 17 wandert in den Vater',
  'Neue Wurzel [16], Höhe wächst'
], c: 0, why: [
  '[13 14 16 17 18] hat 2m + 1 = 5 Schlüssel → Split: die ersten m bleiben, die letzten m in eine neue Seite, das mittlere (16) geht hoch.',
  'Mehr als 2m Schlüssel sind nie erlaubt.',
  'Das mittlere Element von 13 14 16 17 18 ist 16, nicht 17.',
  'Die Höhe wächst nur, wenn die Wurzel splittet – der Vater hat aber Platz.'
] });
