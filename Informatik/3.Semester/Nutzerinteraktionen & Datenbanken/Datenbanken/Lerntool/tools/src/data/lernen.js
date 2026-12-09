/* =====================================================================
   lernen.js · Merksätze und typische Prüfungsfallen je Thema (Bereich Lernen)
   merke: ein Satz, den man in der Klausur sinngemäß hinschreiben kann
   falle: was in Antworten am häufigsten falsch oder unvollständig ist
   siehe: zusätzliche Querverweise (gemeinsame Aufgaben werden automatisch verknüpft)
   ===================================================================== */
LERN({
  't1-dbms': {
    merke: '**DBS = DBMS + DB.** Das DBMS verwaltet die Daten zentral und löst, was Dateien nicht können: Redundanz, Mehrbenutzerbetrieb, Datenunabhängigkeit, Integrität, Sicherheit.',
    falle: 'DB, DBMS und DBS nicht verwechseln: Die **Datenbank** sind die Daten, das **DBMS** ist die Software, das **Datenbanksystem** beides zusammen.'
  },
  't1-3eb': {
    merke: 'Extern (Sichten) – konzeptuell (Gesamtschema) – intern (Dateien, Indexe). **Physische** Datenunabhängigkeit: internes Schema ändern, ohne das konzeptuelle anzufassen. **Logische**: konzeptuelles ändern, ohne die Sichten anzufassen.',
    falle: 'Ein neuer **Index** betrifft nur das **interne** Schema (physische Unabhängigkeit), eine neue **Spalte** das konzeptuelle (logische Unabhängigkeit).'
  },
  't1-entwurf': {
    merke: 'Anforderungsanalyse → **konzeptioneller** Entwurf (ER) → Verteilungsentwurf → **logischer** Entwurf (Relationen) → Datendefinition (SQL) → **physischer** Entwurf (Indexe) → Implementierung.',
    falle: 'Der ER-Entwurf ist **konzeptionell**, das Relationenschema **logisch** – nicht umgekehrt. Indexe gehören in den **physischen** Entwurf.'
  },
  't1-er': {
    merke: 'Entity-Typ = **Rechteck**, Beziehungstyp = **Raute**, Attribut = **Oval**, Schlüssel = **unterstrichen**. Auch Beziehungen können Attribute haben.',
    falle: 'Ein Attribut, das zu **zwei** Entities zugleich gehört (z. B. Franchise eines Vertrags), gehört an die **Beziehung**, nicht an einen der Entity-Typen.'
  },
  't1-kard': {
    merke: '**1:1**, **1:n**, **n:m** sagen, wie oft ein Entity höchstens an der Beziehung teilnimmt. Kardinalitäten sind **Integritätsbedingungen**.',
    falle: 'Eine **dreistellige** Beziehung lässt sich nicht verlustfrei durch drei zweistellige ersetzen – die Kombination der drei geht verloren.',
    siehe: ['t1-not']
  },
  't1-not': {
    merke: 'Intervallnotation `[min,max]` steht an der Linie zum Entity und sagt: An **wie vielen Beziehungen** nimmt **ein** Entity dieses Typs teil? `min = 0` optional, `min = 1` zwingend.',
    falle: 'Bei 1:n sind die Maxima **vertauscht**: Am Wein steht in Chen „n“, im Intervall aber `[1,1]`; am Erzeuger steht in Chen „1“, im Intervall `[0,*]`.',
    siehe: ['t1-kard', 't3-kard']
  },
  't1-weak': {
    merke: 'Schwacher Entity-Typ: nur zusammen mit dem identifizierenden Entity eindeutig → **Doppelrechteck**, identifizierende Beziehung **Doppelraute**, partieller Schlüssel **gestrichelt** unterstrichen.',
    falle: 'Der partielle Schlüssel allein ist **kein** Schlüssel – erst zusammen mit dem Schlüssel des starken Entity-Typs.',
    siehe: ['t3-spez']
  },
  't1-a1': {
    merke: 'Satz für Satz abarbeiten: Substantiv → Entity, Verb → Beziehung, Eigenschaft → Attribut, „mindestens/genau/höchstens“ → Intervall. Am Ende jede Linie auf ihr Intervall prüfen.',
    falle: 'Adressen **atomar** zerlegen (Straße, PLZ, Ort) und „nur innerhalb der Niederlassung eindeutig“ als **schwachen** Entity-Typ erkennen.'
  },
  't2-begr': {
    merke: 'Relation = **Menge** von Tupeln → keine Duplikate, keine Reihenfolge. Relationenschema = Tabellenkopf, Tupel = Zeile, Domäne = Wertebereich eines Attributs.',
    falle: 'Relation und Relationen**schema** nicht verwechseln: Das Schema ist der Kopf (Attribute), die Relation die konkreten Tupel.'
  },
  't2-key': {
    merke: 'Superschlüssel identifiziert eindeutig; **Schlüsselkandidat** ist ein **minimaler** Superschlüssel; der **Primärschlüssel** ist der ausgewählte Kandidat. **Fremdschlüssel** verweisen auf einen Schlüssel einer anderen Relation.',
    falle: 'Ein Superschlüssel muss **nicht minimal** sein – {WeinID, Name} ist Superschlüssel, aber kein Schlüsselkandidat.'
  },
  't2-ops': {
    merke: '**σ** wählt Zeilen (waagerecht), **π** wählt Spalten (senkrecht, Duplikate fallen weg), **β** benennt um. Jede Operation liefert wieder eine Relation → schachtelbar.',
    falle: 'Nach einer Projektion können Tupel **zusammenfallen** – das Ergebnis hat dann weniger Zeilen. Eine Selektion braucht die Attribute, die sie prüft: vorher nicht wegprojizieren!'
  },
  't2-menge': {
    merke: '∪, −, ∩ nur bei **gleichen Attributmengen** (vereinigungsverträglich) – sonst erst mit π/β angleichen. **|r₁ × r₂| = |r₁| · |r₂|**.',
    falle: 'Der Durchschnitt ist **keine** Grundoperation: r₁ ∩ r₂ = r₁ − (r₁ − r₂).'
  },
  't2-join': {
    merke: 'Der natürliche Verbund ⋈ verknüpft über **gleichnamige** Attribute; Tupel ohne Partner (dangling) fallen weg. **Äußere** Verbunde behalten sie und füllen mit **null** auf.',
    falle: 'Haben zwei Relationen **keine** gemeinsamen Attribute, ist r₁ ⋈ r₂ = r₁ × r₂. Und r ⋈ r = r.',
    sims: ['join']
  },
  't2-a2': {
    merke: 'Von **innen nach außen** rechnen und jede Zwischentabelle **mit Schema** hinschreiben. Vorher klären: über welche Attribute wird verbunden?',
    falle: 'Beim Produkt gleichnamige Attribute unterscheiden (R1.C, R2.C). Beim natürlichen Verbund wird über **alle** gemeinsamen Attribute verbunden – nicht nur über eins.'
  },
  't3-regeln': {
    merke: 'Entity-Typ → Relation mit seinen Attributen. Beziehungstyp → Relation mit eigenen Attributen + **Primärschlüsseln aller Beteiligten** (als Fremdschlüssel). Die Kardinalität steckt in der **Schlüsselwahl**.',
    falle: 'Ziel ist die **Informationskapazität**: Das Schema darf weder mehr noch weniger erlauben als das ER-Diagramm.'
  },
  't3-kard': {
    merke: '**n:m** → beide Schlüssel zusammen. **1:n** → Schlüssel der `[_,1]`-Seite. **1:1** → beide einzeln Schlüssel. Verschmelzen nur mit einer **`[1,1]`**-Seite.',
    falle: 'Bei `[0,1]` darf man nicht einfach verschmelzen, ohne **null** zuzulassen – sonst geht die Optionalität verloren.',
    siehe: ['t1-not']
  },
  't3-spez': {
    merke: 'IST: Unterklasse bekommt den **Schlüssel der Oberklasse** (zugleich Fremdschlüssel). Schwach: Schlüssel = Schlüssel des starken Typs + partieller Schlüssel. Rekursiv: Schlüssel **umbenennen** (von, nach).',
    falle: 'Die identifizierende Beziehung eines schwachen Entity-Typs bekommt **keine** eigene Relation – sie wird immer mit der schwachen Seite verschmolzen.',
    siehe: ['t1-weak']
  },
  't3-a3': {
    merke: 'Minimal = überall verschmelzen, wo eine `[1,1]`-Seite es erlaubt; n:m und mehrstellige Beziehungen bleiben eigene Relationen.',
    falle: 'Bei der 1:1-Beziehung „besitzt“ wird der zweite Schlüssel (LizenzNr) **unique** – sonst wäre aus 1:1 ein 1:n geworden.'
  },
  't4-fd': {
    merke: '**X → Y**: gleiche X-Werte ⇒ gleiche Y-Werte. **Attributhülle X⁺**: mit X starten und jede FD anwenden, deren linke Seite schon drin ist. X → Y gilt genau dann, wenn Y ⊆ X⁺.',
    falle: 'Eine FD in die **Gegenrichtung** gilt nicht automatisch: Anbaugebiet → Region heißt nicht Region → Anbaugebiet.'
  },
  't4-key': {
    merke: 'Attribute, die **nie rechts** stehen, gehören in **jeden** Schlüssel. Ihre Hülle berechnen – ist sie ganz R, ist das der Schlüssel. Danach **Minimalität** prüfen.',
    falle: 'Wer die Minimalität vergisst, hat nur einen **Superschlüssel**. Primattribut = steht in **irgendeinem** Schlüssel.'
  },
  't4-anom': {
    merke: 'Redundanz → **Insert**-Anomalie (widersprüchlich einfügen), **Update**-Anomalie (nur teilweise ändern), **Delete**-Anomalie (mit dem letzten Tupel geht eine andere Information verloren).',
    falle: 'Die Delete-Anomalie heißt nicht „man kann nicht löschen“, sondern: Man verliert **ungewollt** eine weitere Information.'
  },
  't4-nf12': {
    merke: '**1NF**: nur atomare Werte. **2NF**: kein Nicht-Primattribut hängt von einem **Teil** eines Schlüssels ab (keine partielle Abhängigkeit).',
    falle: 'Ist jeder Schlüssel **einelementig**, ist ein 1NF-Schema automatisch in 2NF. Primattribute werden bei der 2NF **nicht** geprüft.'
  },
  't4-nf3': {
    merke: '**3NF**: kein Nicht-Primattribut hängt **transitiv** vom Schlüssel ab (K → X → A). **BCNF**: jede linke Seite einer nicht-trivialen FD ist **Superschlüssel**. BCNF ⇒ 3NF.',
    falle: 'Zur Transitivität gehört **X ↛ K** – wenn X selbst ein Schlüssel ist, ist nichts transitiv. Und BCNF lässt sich nicht immer **abhängigkeitstreu** erreichen.'
  },
  't4-treu': {
    merke: '**Abhängigkeitstreu**: alle FDs bleiben über Schlüssel prüfbar. **Verbundtreu**: der Verbund der Teile ergibt wieder genau die Ausgangsrelation. Kriterium für 2 Teile: X₁ ∩ X₂ → X₁ oder X₁ ∩ X₂ → X₂.',
    falle: 'Verbundtreu heißt nicht „keine Tupel verloren“, sondern vor allem: **keine falschen Tupel dazu** (lossless join).'
  },
  't4-dekomp': {
    merke: 'Dekomposition: so lange transitive Abhängigkeiten abspalten (A mit Kopie von X in ein neues Schema XA), bis alles in 3NF ist.',
    falle: 'Die **Reihenfolge** der Abspaltungen zählt – in falscher Reihenfolge geht die **Abhängigkeitstreue** verloren.'
  },
  't4-a4': {
    merke: 'Immer dasselbe Muster: **Schlüssel** finden → Anomalie konstruieren → partielle Abhängigkeiten (2NF) → transitive Abhängigkeiten (3NF) → abhängigkeitstreu zerlegen.',
    falle: 'Für die Insert-Anomalie ein Tupel mit **neuem** Schlüsselwert wählen, das eine **Nicht-Schlüssel-FD** verletzt – ein doppelter Schlüssel wäre gar nicht einfügbar.'
  },
  't5-sprach': {
    merke: '**DDL** definiert (create, alter, drop), **DML** ändert (insert, update, delete), Anfragen mit **select**. `varchar(n)` variabel, `char(n)` fest, `date` als `\'YYYY-MM-DD\'`.',
    falle: '`select` gehört nicht zur DDL. Und in MySQL stehen Zeichenketten in **einfachen** Anführungszeichen.'
  },
  't5-ddl': {
    merke: 'Schema → `create table`: Attribut + Typ + `not null`, unterstrichen → `primary key`, Pfeil → `constraint Name foreign key (…) references Ziel(…)`.',
    falle: 'Referenzierte Tabellen **zuerst** anlegen. Ein Fremdschlüssel muss auf einen **Primärschlüssel oder unique**-Spalte zeigen und denselben Typ haben.',
    siehe: ['t5-a6']
  },
  't5-dml': {
    merke: '`insert into T (Spalten) values (…)` · `update T set … where …` · `delete from T where …`. Eltern **vor** Kindern einfügen, Kinder **vor** Eltern löschen.',
    falle: '`update` oder `delete` **ohne where** betrifft **alle** Zeilen.'
  },
  't5-query': {
    merke: 'Reihenfolge der Klauseln: `select … from … where … group by … having … order by … limit`. **where** filtert Zeilen, **having** filtert Gruppen.',
    falle: 'SQL entfernt Duplikate **nicht** automatisch – dafür `distinct`. Aggregatfunktionen gehören nicht ins `where`, sondern ins `having`.',
    siehe: ['t2-join']
  },
  't5-a6': {
    merke: 'Videothek → Inventar → Film anlegen (Reihenfolge der Fremdschlüssel). Alle Spalten `not null`, Fremdschlüssel **benannt** mit `constraint`.',
    falle: 'Teil c): Den Namen einer Videothek ändern, die schon referenziert wird, geht nur mit **`on update cascade`** am Fremdschlüssel.'
  },
  't5-ta': {
    merke: '**ACID**: Atomarität (ganz oder gar nicht), Konsistenz (gültiger Zustand danach), Isolation (wie allein), Dauerhaftigkeit (bleibt nach commit).',
    falle: 'Dirty Read, Non-Repeatable Read, Phantom und Lost Update auseinanderhalten: **Dirty** = nicht festgeschriebene Daten gelesen, **Non-Repeatable** = gleiche Zeile ändert sich, **Phantom** = neue Zeilen tauchen auf.',
    sims: ['ta']
  },
  't6-baum': {
    merke: 'Binäre Suchbäume entarten bei sortierten Eingaben zur **Liste**. Ausgeglichene Bäume halten die Höhe bei O(log n).',
    falle: 'Höhe und Tiefe nicht verwechseln: **Tiefe** misst von der Wurzel nach unten, **Höhe** ist der längste Pfad zu einem Blatt.'
  },
  't6-def': {
    merke: 'B-Baum der Ordnung m: jede Seite (außer Wurzel) hat **m bis 2m** Schlüssel, **i Schlüssel → i + 1 Kinder**, alle Blätter auf **einer** Ebene.',
    falle: 'Verzweigungsgrad ≠ Ordnung: Verzweigungsgrad **3** heißt **m = 1** (1–2 Schlüssel pro Seite), Verzweigungsgrad 5 heißt m = 2.'
  },
  't6-ins': {
    merke: 'Einfügen immer im **Blatt**. Läuft eine Seite über (2m + 1), wird sie **gesplittet**: das **mittlere** Element wandert in den Vater – ggf. rekursiv bis zur Wurzel.',
    falle: 'B-Bäume wachsen **an der Wurzel**, nicht an den Blättern – nur ein Wurzel-Split erhöht die Höhe.'
  },
  't6-del': {
    merke: 'Unterlauf (< m): Hat der Nachbar **mehr als m**, wird **ausgeglichen** (über den Vater). Hat er **genau m**, werden beide mit dem Vaterelement **vereinigt**.',
    falle: 'Beim Löschen aus einer **inneren** Seite das Element durch den **Vorgänger** aus dem Blatt ersetzen – und dann dort den Unterlauf prüfen.'
  },
  't6-plus': {
    merke: 'B⁺-Baum: Datensätze **nur in den Blättern**, innere Seiten nur Schlüssel + Zeiger → höherer Verzweigungsgrad → geringere Höhe → weniger Plattenzugriffe.',
    falle: 'Die Höhe hängt am **Logarithmus zur Basis Verzweigungsgrad**: log₅₀ 1.000.000 ≈ 4 Zugriffe, nicht 20.'
  },
  't6-a5': {
    merke: 'Nach **jeder Strukturänderung** (Split, Ausgleichen, Vereinigung) den Baum neu zeichnen. Am Ende prüfen: Blätter auf einer Ebene, jede Seite m bis 2m Schlüssel.',
    falle: 'Bei Verzweigungsgrad 3 läuft eine Seite schon beim **dritten** Schlüssel über – viele Splits, deshalb sauber Schritt für Schritt.'
  }
});
