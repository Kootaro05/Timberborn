/* =====================================================================
   Teil 5 · SQL (VL 05) und Transaktionen (VL 06)
   Klausur A6: Datenbankschema mit SQL erstellen (Übung 05-02 Videothek)
   ===================================================================== */
TEIL({ id: 't5', nr: 5, title: 'SQL & Transaktionen', short: 'SQL', lead: 'VL 05 + 06 · Klausur A6: Schema in SQL anlegen, befüllen, ändern (05-02)' });

const SQL_0502 = `<pre class="code">create table Videothek (
    Name            varchar(100) not null,
    Gruendungsdatum date         not null,
    primary key (Name)
);

create table Inventar (
    IID  int          not null,
    Name varchar(100) not null,
    primary key (IID),
    constraint FK_Inventar_Videothek foreign key (Name)
        references Videothek(Name) on update cascade
);

create table Film (
    FID   int          not null,
    Name  varchar(200) not null,
    Dauer int          not null,   -- Minuten
    IID   int          not null,
    primary key (FID),
    constraint FK_Film_Inventar foreign key (IID)
        references Inventar(IID),
    check (Dauer > 0)
);

-- b)
insert into Videothek (Name, Gruendungsdatum) values ('Blockbuster', '1985-10-19');
insert into Inventar (IID, Name) values (1, 'Blockbuster');
insert into Film (FID, Name, Dauer, IID) values (1, 'Star Trek: Insurrection', 103, 1);

-- c)
update Videothek set Name = 'Netflix' where Name = 'Blockbuster';</pre>`;

S({ id: 't5-sprach', teil: 't5', title: 'SQL-Teilsprachen & MySQL-Datentypen', ref: 'VL 05 · Folien 2–20',
  worum: ['SQL ist eine Sprache für alles: Tabellen anlegen (DDL), Daten ändern (DML), abfragen (IQL), Sichten und Indexe. Früher hatte jede Aufgabe ihre eigene Sprache und Rolle.', 'Für 05-02 musst du **plausible Datentypen** wählen – also wissen, was varchar, int und date in MySQL bedeuten.'],
  safe: ['**DDL** (Data Definition Language): create/alter/drop table, Constraints – Datenbankadministrator, Entwickler.', '**DML** (Data Manipulation Language): insert, update, delete.', '**IQL** (Interactive Query Language): select-Anfragen. **VDL**: create view. **SSL**: create index. **DBPL**: Prozeduren/Funktionen.', 'SQL ist von **ANSI und ISO** standardisiert und umfasst heute alle Teilsprachen.', '**varchar(n)**: Zeichenkette variabler Länge bis n (0–65535) · **char(n)**: feste Länge (0–255).', '**int/integer**: Ganzzahl (−2³¹ … 2³¹−1) · tinyint, smallint, bigint · **decimal(p, d)** exakt (Geld) · float/double.', '**date** (YYYY-MM-DD), datetime, timestamp, time, year · **bool** = tinyint (0 = false).', 'Kommentare: `-- …` einzeilig, `/* … */` mehrzeilig. Datenbank: create database, use, drop database if exists.'],
  verben: [['definieren', 'Die DDL [[definiert]] Tabellen und Integritätsbedingungen.'], ['manipulieren', 'Die DML [[manipuliert]] den Tabelleninhalt.']]
});
S({ id: 't5-ddl', teil: 't5', title: 'DDL: create table und Constraints', ref: 'VL 05 · Folien 21–30',
  worum: ['Ein `create table` übersetzt ein Relationenschema 1:1: Attribute mit Datentyp, Primärschlüssel unterstrichen → `primary key`, Pfeil → `foreign key … references`.', 'In 05-02 werden Punkte für **plausible Typen**, **not null** und **benannte Fremdschlüssel** vergeben – die Namen kommen über `constraint FK_…`.'],
  safe: ['**create table** T (Spalte Typ [not null] [default …], …, primary key (…), constraint Name foreign key (…) references Ziel(…));', '**not null**: Spalte muss einen Wert haben (Primärschlüssel sind automatisch not null).', '**default**: Standardwert, wenn beim Insert nichts angegeben ist – `Farbe varchar(100) not null default \'Rot\'`.', '**check**: Wertebereich einschränken – `check (Jahrgang >= 1950)`; als Tabellenbedingung auch über mehrere Spalten.', '**primary key**: eindeutig + not null; **nur einer** pro Tabelle, kann mehrere Spalten umfassen.', '**unique**: eindeutig, mehrere pro Tabelle erlaubt – für weitere Schlüsselkandidaten: `alter table Erzeuger add constraint UC_LizenzNr unique (LizenzNr);`', '**foreign key**: `constraint FK_Weingut foreign key (Weingut) references Erzeuger(Weingut)` – Kindtabelle verweist auf Primärschlüssel der Eltern-(referenzierten) Tabelle.', '**alter table** fügt Spalten/Constraints hinzu oder entfernt sie: `alter table Wein add Weingut varchar(100) not null;`', '**on update cascade / on delete cascade**: Änderungen am referenzierten Schlüssel werden an die Fremdschlüssel weitergegeben (sonst wird die Änderung verweigert).'],
  verben: [['referenzieren', 'Der Fremdschlüssel [[referenziert]] den Primärschlüssel der Elterntabelle.'], ['erzwingen', 'not null [[erzwingt]] einen Wert in jeder Zeile.'], ['einschränken', 'check [[schränkt]] den Wertebereich einer Spalte [[ein]].']]
});
S({ id: 't5-dml', teil: 't5', title: 'DML: insert, update, delete', ref: 'VL 05 · Folien 54–58',
  worum: ['Drei Änderungsoperationen. SQL denkt **mengenweise**: `update … where …` ändert alle passenden Zeilen auf einmal.', 'Reihenfolge beim Befüllen: erst die **referenzierte** Tabelle (Videothek), dann die verweisende (Inventar), dann Film – sonst verletzt der Fremdschlüssel die referentielle Integrität.'],
  safe: ['**insert into** T (Spalten) **values** (…); – Strings in einfachen Anführungszeichen, Datum als \'YYYY-MM-DD\'.', '**insert into … select …**: kopiert Ergebnis einer Anfrage (Typen müssen passen).', '**update** T **set** Spalte = Wert **where** Bedingung; – ohne where werden **alle** Zeilen geändert!', '**delete from** T **where** Bedingung;', 'Ein-Tupel- und **Mehr-Tupel-Operationen**; SQL unterstützt v. a. Mehr-Tupel-Operationen.', 'Einfügereihenfolge: **Eltern vor Kindern**; Löschreihenfolge umgekehrt (oder `on delete cascade`).', 'Primärschlüssel ändern, auf den Fremdschlüssel zeigen: nur mit **on update cascade** – sonst Fehler, oder neu einfügen → Kinder umhängen → alt löschen.'],
  verben: [['einfügen', 'insert [[fügt]] neue Tupel in eine Basisrelation [[ein]].'], ['weitergeben', 'on update cascade [[gibt]] die Schlüsseländerung an die Fremdschlüssel [[weiter]].']]
});
S({ id: 't5-query', teil: 't5', title: 'Anfragen: select, join, group by, having', ref: 'VL 05 · Folien 31–53, Übung 05-01',
  worum: ['`select` ist die Relationenalgebra in Textform: **from** ≈ Produkt/Verbund, **where** ≈ σ, **select** ≈ π (aber **ohne** automatische Duplikatentfernung – dafür `distinct`).', 'Aggregation geht über die Algebra hinaus: Mit `group by` zählst und summierst du pro Gruppe, `having` filtert danach.'],
  safe: ['Grundform: **select** Spalten **from** Tabellen **where** Bedingung **group by** … **having** … **order by** … [asc|desc] **limit** n.', '**distinct** entfernt Duplikate (SQL arbeitet sonst mit Multimengen).', '**inner join … on** a.x = b.x: nur Paare mit Partner · **left/right join**: partnerlose Zeilen bleiben mit NULL.', '**Aggregatfunktionen**: count, sum, avg, min, max – meist mit **group by**.', '**having** filtert Gruppen (where kann keine Aggregate).', 'Operatoren: and, or, not, **like** \'Ba%\' (% beliebig viele, _ genau ein Zeichen), **in** (…), **between** a and b (inklusiv), **is null**, exists, any.', '**union** verlangt gleiche Spaltenzahl, ähnliche Typen, gleiche Reihenfolge.', 'Aliase: `select c.city from city c` · Self-Join: dieselbe Tabelle zweimal mit Aliasen.'],
  verben: [['gruppieren', 'group by [[gruppiert]] Zeilen mit gleichen Werten.'], ['filtern', 'having [[filtert]] Gruppen nach einem Aggregat.']]
});
S({ id: 't5-a6', teil: 't5', title: 'Klausuraufgabe 6: 05-02 Videothek in SQL', ref: 'Übung 05-02 · Klausur A6', klausur: [6],
  worum: ['Schema: **Videothek**(<u>Name</u>, Gruendungsdatum), **Inventar**(<u>IID</u>, Name → Videothek), **Film**(<u>FID</u>, Name, Dauer, IID → Inventar).', 'Teil c) ist die Falle: Name ist **Primärschlüssel** von Videothek und wird von Inventar referenziert. Ein einfaches update scheitert – außer der Fremdschlüssel hat **on update cascade**. Das muss schon in a) mitgedacht sein.'],
  safe: ['Reihenfolge: **Videothek → Inventar → Film** anlegen (referenzierte Tabellen zuerst).', 'Typen: Name **varchar(100)**, Gruendungsdatum **date**, IDs **int**, Dauer **int** (Minuten), Filmname varchar(200).', 'Alle Spalten **not null** (nichts ist optional), IDs als **primary key** (optional auto_increment).', 'Fremdschlüssel benannt: **constraint FK_Inventar_Videothek foreign key (Name) references Videothek(Name) on update cascade**; **constraint FK_Film_Inventar foreign key (IID) references Inventar(IID)**.', 'b) Datum im ISO-Format **\'1985-10-19\'**; Einfügen in der Reihenfolge Videothek, Inventar, Film; Doppelpunkt im Titel ist im String unproblematisch.', 'c) **update Videothek set Name = \'Netflix\' where Name = \'Blockbuster\';** – klappt nur dank on update cascade (Inventar.Name wird mitgeändert).', 'Ohne cascade: neue Videothek Netflix einfügen → **update Inventar set Name = \'Netflix\' where Name = \'Blockbuster\'** → alte löschen.'],
  verben: [['anlegen', 'Ich [[lege]] die referenzierte Tabelle zuerst [[an]].'], ['benennen', 'Fremdschlüssel [[benenne]] ich mit constraint FK_….']],
  blocks: [{ k: 'bsp', h: 'Musterlösung 05-02', html: SQL_0502 }]
});
S({ id: 't5-ta', teil: 't5', title: 'Transaktionen: ACID, Probleme, Isolation', ref: 'VL 06',
  worum: ['Eine Überweisung sind zwei Schritte (abbuchen, gutschreiben). Bricht dazwischen alles ab, ist Geld verschwunden. Die **Transaktion** klammert beide zu einer Einheit: ganz oder gar nicht.', 'Laufen mehrere Transaktionen gleichzeitig, können sie sich gegenseitig stören – vier klassische Probleme. Die Lösung heißt **Serialisierbarkeit**, praktisch umgesetzt mit Sperren.'],
  safe: ['**Transaktion**: Folge von DB-Operationen, die bzgl. der Integritätsüberwachung eine **Einheit** ist; währenddessen dürfen Bedingungen temporär verletzt sein, davor und danach nicht.', '**Atomicity**: ganz oder gar nicht, keine Zwischenzustände nach Abbruch.', '**Consistency**: nach erfolgreichem Ende gültiger Zustand – Transaktion = Einheit der Integritätsüberwachung.', '**Isolation**: simulierter Einbenutzerbetrieb, nebenläufige Transaktionen beeinflussen sich nicht.', '**Durability**: Wirkung erfolgreicher Transaktionen ist dauerhaft.', 'Befehle: **start transaction** (BoT, seit SQL:1999), **commit**, **rollback** (abort); MySQL läuft im **Auto-Commit**.', '**Nonrepeatable Read**: Daten lesen, die eine andere Transaktion gerade ändert · **Dirty Read**: nicht freigegebene Daten lesen, die bei Abbruch ungültig werden · **Phantom**: neue Datensätze während der Transaktion · **Lost Update**: Änderung wird überschrieben.', '**Serialisierbar**: verschränkte Ausführung hat denselben Effekt wie **irgendeine** serielle. **Zwei-Phasen-Sperrprotokoll (2PL)**: nach der ersten Freigabe keine neuen Sperren; Lese- (geteilt) und Schreibsperren (exklusiv); Deadlocks erkennen und auflösen.', '**Isolationsstufen**: read uncommitted (Dirty Read möglich) < read committed < repeatable read (Phantome noch möglich) < **serializable** (Standard, alles verhindert).'],
  verben: [['zurücksetzen', 'rollback [[setzt]] alle Änderungen der Transaktion [[zurück]].'], ['sperren', 'Das 2PL [[sperrt]] jedes Objekt vor dem Zugriff.'], ['überschreiben', 'Beim Lost Update [[überschreibt]] eine Transaktion die Änderung der anderen.']]
});

/* ======================= Übungen ======================= */
X({ id: 'o_0502', type: 'order', st: 't5-a6', also: ['t5-dml'], title: '05-02: Reihenfolge der Anweisungen', items: ['create table Videothek', 'create table Inventar (mit FK auf Videothek)', 'create table Film (mit FK auf Inventar)', "insert into Videothek … ('Blockbuster', '1985-10-19')", "insert into Inventar … (1, 'Blockbuster')", "insert into Film … (1, 'Star Trek: Insurrection', 103, 1)", "update Videothek set Name = 'Netflix' …"], why: 'Eine Tabelle mit Fremdschlüssel kann erst angelegt bzw. befüllt werden, wenn die referenzierte Tabelle und das referenzierte Tupel existieren.' });
X({ id: 'z_ddl', type: 'cloze', st: 't5-a6', also: ['t5-ddl'], title: '05-02 a) Inventar-Tabelle ergänzen', prompt: 'Setze die SQL-Schlüsselwörter ein.', text: ['{{create}} table Inventar ( IID int {{not null}}, Name varchar(100) not null,', '{{primary key}} (IID),', 'constraint FK_Inventar_Videothek {{foreign key}} (Name) {{references}} Videothek(Name) on update {{cascade}} );'], extra: ['unique', 'default', 'insert', 'restrict'],
  why: 'Primärschlüssel über primary key, Fremdschlüssel mit benanntem constraint … foreign key … references; cascade braucht Teil c).' });
X({ id: 'z_dml', type: 'cloze', st: 't5-a6', also: ['t5-dml'], title: '05-02 b) und c)', text: ["{{insert into}} Videothek (Name, Gruendungsdatum) {{values}} ('Blockbuster', '1985-10-19');", "{{update}} Videothek {{set}} Name = 'Netflix' {{where}} Name = 'Blockbuster';"], extra: ['select', 'alter', 'from'] });
X({ id: 'm_cascade', type: 'mc', st: 't5-a6', also: ['t5-ddl'], title: 'Warum braucht 05-02 c) on update cascade?', o: ['Name ist Primärschlüssel von Videothek und wird von Inventar referenziert – ohne cascade lehnt das DBMS die Änderung ab', 'Weil update ohne cascade nie funktioniert', 'Weil varchar-Spalten nicht geändert werden dürfen', 'Weil Filme sonst gelöscht werden'], c: 0,
  why: ['Stimmt: Die Änderung würde Inventar-Zeilen mit „Blockbuster“ verwaisen lassen (referentielle Integrität) – cascade ändert sie mit.', 'update funktioniert normal; nur referenzierte Schlüsselwerte sind betroffen.', 'Jede Spalte darf geändert werden, Typ ist egal.', 'Filme hängen an IID, nicht am Namen; gelöscht wird nichts.'] });
X({ id: 'm_typ', type: 'mc', st: 't5-sprach', also: ['t5-a6'], title: 'Plausible Datentypen für 05-02', prompt: 'Welche Zuordnungen sind plausibel?', o: ['Gruendungsdatum → date', 'Dauer (Minuten) → int', 'Name → varchar(100)', 'IID → varchar(1)', 'Gruendungsdatum → varchar(10)'], c: [0, 1, 2],
  why: ['Stimmt: date speichert YYYY-MM-DD und erlaubt Datumsvergleiche.', 'Stimmt: ganze Minuten.', 'Stimmt: variable Länge mit vernünftiger Obergrenze.', 'Ein Zeichen reicht für keine ID-Folge; IDs sind Zahlen → int.', 'Datum als Text verhindert Vergleiche/Validierung – date ist plausibel.'] });
X({ id: 'p_constr', type: 'slots', st: 't5-ddl', title: 'Constraint ↔ Wirkung', pairs: [['not null', 'Spalte muss immer einen Wert haben', 'Optionale Attribute bleiben ohne not null.'], ['default', 'Standardwert, wenn beim Einfügen nichts angegeben ist'], ['check', 'schränkt den Wertebereich ein', 'z. B. check (Jahrgang >= 1950).'], ['primary key', 'eindeutig und not null, genau einer pro Tabelle'], ['unique', 'eindeutig, mehrere pro Tabelle möglich', 'Für weitere Schlüsselkandidaten (z. B. LizenzNr).'], ['foreign key … references', 'Wert muss als Primärschlüssel in der referenzierten Tabelle vorkommen']] });
X({ id: 'b_sprach', type: 'buckets', st: 't5-sprach', title: 'Welche Teilsprache?', buckets: [{ n: 'DDL', items: ['create table', 'alter table', 'drop table'] }, { n: 'DML', items: ['insert', 'update', 'delete'] }, { n: 'IQL (Anfrage)', items: ['select … from … where'] }, { n: 'VDL / SSL', items: ['create view', 'create index'] }] });
X({ id: 'z_query', ctx: '<b>Schema 05-01</b><br><code>LAND(LName)</code> · <code>LIEFERANT(FName, Jahresumsatz)</code> · <code>MOTORART(MArt)</code> · <code>MOTORTYP(MTyp, Leistung, MArt → MOTORART)</code> · <code>HERSTELLER(Automarke, LName → LAND)</code> · <code>AUTOMODELL(AName, Einstiegspreis, Automarke → HERSTELLER)</code> · <code>HAT_FABRIK_IN(Automarke → HERSTELLER, LName → LAND)</code> · <code>ANGETRIEBEN_VON(AName → AUTOMODELL, MTyp → MOTORTYP)</code> · <code>LIEFERT_FÜR(FName → LIEFERANT, AName → AUTOMODELL, Anteil)</code>', type: 'cloze', st: 't5-query', title: '05-01: Anfragen vervollständigen', text: ["Alle Automarken, die mit „La“ beginnen: select Automarke from HERSTELLER where Automarke {{like}} 'La%';", 'Für wie viele Automodelle liefert jeder Lieferant? select FName, {{count}}(distinct AName) from LIEFERT_FÜR {{group by}} FName;', 'Alle Länder mit Hauptverwaltung: select {{distinct}} LName from HERSTELLER;'], extra: ['having', 'sum', 'order by'] });
X({ id: 'm_having', type: 'mc', st: 't5-query', title: 'where oder having?', prompt: 'Kunden mit Gesamtzahlung > 200 – wo steht die Bedingung sum(amount) > 200?', o: ['im having nach group by', 'im where', 'im select', 'im order by'], c: 0,
  why: ['Stimmt: having filtert Gruppen nach Aggregaten.', 'where wird vor der Gruppierung ausgewertet und kann keine Aggregate.', 'select legt nur die Ausgabespalten fest.', 'order by sortiert, filtert nicht.'] });
X({ id: 'p_acid', type: 'slots', st: 't5-ta', title: 'ACID', pairs: [['Atomicity', 'ganz oder gar nicht, keine Zwischenzustände'], ['Consistency', 'nach Ende gültiger Datenbankzustand'], ['Isolation', 'simulierter Einbenutzerbetrieb'], ['Durability', 'Wirkung bleibt dauerhaft erhalten']] });
X({ id: 'p_tprob', type: 'slots', st: 't5-ta', title: 'Probleme im Mehrbenutzerbetrieb', pairs: [['Lost Update', 'zwei Transaktionen erhöhen denselben Zähler, eine Erhöhung geht verloren', 'Beide lesen 10 und schreiben 11.'], ['Dirty Read', 'T2 liest Werte von T1, T1 wird danach abgebrochen', 'T2 hat mit nie gültigen Daten gerechnet und committet – unlösbar.'], ['Nonrepeatable Read', 'T1 liest einen Wert, den T2 gerade ändert – inkonsistentes Lesen', 'Integritätsbedingung A + B + C = 0 sieht für T1 verletzt aus.'], ['Phantom', 'während T1 läuft, fügt T2 einen neuen passenden Datensatz ein', 'Tupelsperren helfen nicht – Relation sperren.']] });
X({ id: 'm_iso', type: 'mc', st: 't5-ta', title: 'Welche Isolationsstufe verhindert auch Phantome?', o: ['serializable', 'repeatable read', 'read committed', 'read uncommitted'], c: 0,
  why: ['Stimmt: die stärkste Stufe garantiert Serialisierbarkeit.', 'Verhindert inkonsistentes Lesen, Phantome können noch auftreten.', 'Erlaubt nur endgültig geschriebene Werte, verhindert aber kein inkonsistentes Lesen.', 'Schwächste Stufe – sogar Dirty Reads möglich.'] });
X({ id: 'v_ta', type: 'cloze', st: 't5-ta', title: 'Fachverben: Transaktionen', text: ['rollback {{setzt}} alle Änderungen der Transaktion zurück.', 'Beim Lost Update {{überschreibt}} eine Transaktion die Änderung einer anderen.', 'Im Zwei-Phasen-Sperrprotokoll darf eine Transaktion nach der ersten Freigabe keine neuen Sperren {{anfordern}}.'], extra: ['committet', 'projiziert'] });
X({ id: 'f_0502', type: 'free', st: 't5-a6', title: '05-02 komplett in SQL', q: 'a) Implementiere Videothek(<u>Name</u>, Gruendungsdatum), Inventar(<u>IID</u>, Name → Videothek), Film(<u>FID</u>, Name, Dauer, IID → Inventar) mit plausiblen Typen, not null und benannten Fremdschlüsseln. b) Lege die am 19.10.1985 gegründete Videothek „Blockbuster“ mit einem Inventar und dem Film „Star Trek: Insurrection“ (103 min) an. c) Benenne „Blockbuster“ in „Netflix“ um.', a: SQL_0502 });
X({ id: 'f_0501', ctx: '<code>MOTORTYP(MTyp, Leistung, MArt → MOTORART)</code> · <code>ANGETRIEBEN_VON(AName → AUTOMODELL, MTyp → MOTORTYP)</code> · <code>AUTOMODELL(AName, Einstiegspreis, Automarke → HERSTELLER)</code>', type: 'free', st: 't5-query', title: '05-01: Modelle mit mindestens 150 PS', q: 'ANGETRIEBEN_VON(AName → AUTOMODELL, MTyp → MOTORTYP), MOTORTYP(MTyp, Leistung, MArt). Gib alle Automodelle an, die mit mindestens 150 PS lieferbar sind – in SQL und in Relationenalgebra.', a: ['SQL: select distinct AName from ANGETRIEBEN_VON inner join MOTORTYP on ANGETRIEBEN_VON.MTyp = MOTORTYP.MTyp where Leistung >= 150;', 'Algebra: π_AName(σ_Leistung≥150(ANGETRIEBEN_VON ⋈ MOTORTYP))', 'distinct, weil ein Modell mehrere passende Motoren haben kann (SQL entfernt Duplikate nicht automatisch).'] });

DATA.spick.t5 = [
  { h: 'SQL', items: ['DDL create/alter/drop · DML insert/update/delete · IQL select · VDL view · SSL index.', 'create table T (A typ not null, …, primary key (…), constraint FK_x foreign key (…) references U(…) on update cascade);', 'Eltern zuerst anlegen und befüllen; Primärschlüssel ändern nur mit on update cascade.', 'select distinct … from … join … on … where … group by … having … order by … limit …'] },
  { h: 'Transaktionen', items: ['ACID: Atomicity, Consistency, Isolation, Durability. start transaction / commit / rollback.', 'Probleme: Lost Update, Dirty Read, Nonrepeatable Read, Phantom.', 'Serialisierbar = gleicher Effekt wie irgendeine serielle Ausführung; 2PL; Isolationsstufen bis serializable.'] }
];
DATA.befehle.push(
  ['create table T (… primary key (A))', 'legt eine Tabelle an', 'Primärschlüssel unterstrichen → primary key'],
  ['A typ not null default x', 'Pflichtspalte mit Standardwert', "Farbe varchar(100) not null default 'Rot'"],
  ['check (Bedingung)', 'Wertebereich einschränken', 'check (Jahrgang >= 1950)'],
  ['constraint FK_x foreign key (A) references U(B)', 'benannter Fremdschlüssel', '+ on update cascade / on delete cascade'],
  ['alter table T add … / add constraint … unique (A)', 'Spalte oder Constraint nachträglich', 'unique für weitere Schlüsselkandidaten'],
  ["insert into T (A, B) values ('x', 1)", 'Tupel einfügen', "Datum als '1985-10-19'"],
  ['update T set A = x where …', 'Tupel ändern', 'ohne where: alle Zeilen!'],
  ['delete from T where …', 'Tupel löschen', 'Kinder vor Eltern bzw. cascade'],
  ['select distinct … from … where …', 'Anfrage (π, σ)', 'distinct entfernt Duplikate'],
  ['… inner / left join U on T.a = U.a', 'Verbund / äußerer Verbund', 'left join: partnerlose links bleiben (NULL)'],
  ['group by … having …', 'Gruppieren und Gruppen filtern', 'count, sum, avg, min, max'],
  ["like 'La%' · in (…) · between a and b · is null", 'Muster, Liste, Bereich, Null', '% beliebig, _ genau ein Zeichen']
);
