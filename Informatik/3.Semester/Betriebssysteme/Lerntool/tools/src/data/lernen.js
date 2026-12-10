/* =====================================================================
   lernen.js · Merksätze und typische Prüfungsfallen je Thema (Bereich Lernen)
   merke: ein Satz, den man in der Klausur sinngemäß hinschreiben kann
   falle: was in Antworten am häufigsten falsch oder unvollständig ist
   siehe: zusätzliche Querverweise (gemeinsame Aufgaben werden automatisch verknüpft)
   ===================================================================== */
LERN({
  't1-arch': {
    merke: 'Von Neumann: **ein** Speicher und **ein** Bus für Befehle und Daten → nacheinander. Harvard: **zwei** getrennte Speicher mit eigenem Bus → gleichzeitig.',
    falle: 'Nicht „Harvard hat mehr Speicher“ schreiben – der Unterschied ist die **Trennung** von Befehls- und Datenspeicher samt eigenem Bus, nicht die Größe.',
    siehe: ['t1-harvard', 't1-flaschenhals']
  },
  't1-vna5': {
    merke: 'Fünf Komponenten = vier Werke + Bus: **Rechenwerk** (ALU) rechnet, **Steuerwerk** holt/dekodiert/steuert, **Speicherwerk** speichert Daten und Befehle, **E/A-Werk** verbindet nach außen, **Bus** transportiert.',
    falle: 'Nur die Namen aufzählen bringt kaum Punkte – zu jeder Komponente gehört ein Halbsatz mit Funktionsverb. Und: ALU + Steuerwerk sind heute **zusammen die CPU**.'
  },
  't1-vorteile': {
    merke: 'Vorteil der VNA: einfach, konsistent, Programme sind veränderbar wie Daten. Nachteil: Befehle und Daten können **nicht parallel** geladen werden.',
    falle: '„Sequenziell“ ist hier ein **Vorteil** (keine widersprüchlichen gleichzeitigen Zugriffe) und zugleich die Ursache des Nachteils (weniger Leistung) – beides gehört in die Antwort.',
    siehe: ['t1-flaschenhals']
  },
  't1-flaschenhals': {
    merke: 'Der Von-Neumann-Flaschenhals ist **konzeptionell**: Alles muss durch den einen Bus, die CPU wartet. Gegenmittel: VLSI-Chipsätze und ein geteilter Bus (Northbridge schnell, Southbridge langsam).',
    falle: 'Nicht mit der Memory Wall verwechseln: Flaschenhals = Architektur (ein Bus), Memory Wall = Technik (RAM zu langsam).',
    siehe: ['t1-memwall']
  },
  't1-memwall': {
    merke: 'Memory Wall: CPU wurde ca. **60 %/Jahr** schneller, DRAM nur ca. **9 %/Jahr** → die CPU wartet. Lösung: **Cache** aus schnellem SRAM zwischen Kern und RAM (L1i/L1d, L2, L3).',
    falle: 'Die Memory Wall ist eine **technische** Grenze, keine konzeptionelle. Und „mehr RAM“ hilft nicht – der RAM ist zu **langsam**, nicht zu klein.'
  },
  't1-harvard': {
    merke: 'Heutige PCs sind eine **modifizierte Harvard-Architektur**: außen ein gemeinsamer Hauptspeicher (VNA), innen getrennte L1-Caches für Befehle und Daten und mehrere parallele Rechenwerke.',
    falle: 'Die Antwort „ein PC ist eine Harvard-Architektur“ ist zu grob – der Hauptspeicher ist weiterhin gemeinsam, nur **teilweise** getrennt.'
  },
  't1-bus': {
    merke: '**n Adressleitungen → 2^n Byte Adressraum.** 20 Bit = 1 MB, 32 Bit = 4 GB, 48 Bit = 256 TB. Rechentrick: 2^10 = KB, 2^20 = MB, 2^30 = GB, 2^40 = TB.',
    falle: 'Datenbusbreite und Adressbusbreite nicht verwechseln: Der **Adress**bus bestimmt, wie viel Speicher erreichbar ist; der **Daten**bus, wie viel pro Takt transportiert wird.'
  },
  't1-risc': {
    merke: 'CISC: viele komplexe Befehle, per **Microcode** in mehreren Takten interpretiert. RISC: wenige einfache Befehle, **ein Takt** je Befehl, fest verdrahtet → mehr Leistung pro Watt.',
    falle: 'x86 ist nach außen CISC, arbeitet **intern aber mit RISC-Kern**. Und: Mooresches Gesetz = Verdopplung der **Transistoranzahl** (ca. alle 18–24 Monate), nicht der Taktrate.'
  },
  't2-def': {
    merke: 'Ein Betriebssystem hat zwei Hauptaufgaben: **Abstraktion** der Hardware (einheitliche Schnittstellen) und **Verwaltung/Zuteilung** der Ressourcen (CPU, RAM, Speicher).',
    falle: 'Nur eine der beiden Aufgaben zu nennen kostet die Hälfte der Punkte – Abstraktion **und** Ressourcenverwaltung gehören zusammen.'
  },
  't2-firmware': {
    merke: 'Firmware sitzt direkt auf der Hardware (unter Treiber und BS). BIOS: POST → Bootloader aus dem MBR. UEFI: Nachfolger mit GPT, Secure Boot und grafischer Oberfläche.',
    falle: 'Hyper-V **Generation 2** heißt UEFI (GPT, Secure Boot), **Generation 1** heißt BIOS – die Zuordnung wird gern vertauscht.',
    siehe: ['t3-vm']
  },
  't2-syscall': {
    merke: 'Anwendungen im **Benutzermodus** (Ring 3) dürfen Hardware nicht direkt nutzen. Ein **Systemaufruf** wechselt kontrolliert in den **Kernelmodus** (Ring 0); dort prüft und erledigt der Kernel die Anfrage.',
    falle: 'Nicht das Programm schaltet in den Kernelmodus, sondern ein **Trap/Software-Interrupt** übergibt die Kontrolle an den Kernel – das Programm selbst bleibt unprivilegiert.'
  },
  't2-konzepte': {
    merke: 'Grundabstraktionen: **Prozess** für die CPU, **Adressraum** für den RAM, **Datei** für Massenspeicher, **Treiber** für Geräte – dazu Schutz über Kernel-/Benutzermodus.',
    falle: 'Ein Treiber ist kein Teil der Hardware, sondern **Software**, die gerätespezifische Befehle für das BS übersetzt.'
  },
  't2-prozess': {
    merke: 'Prozess = **Programm in Ausführung** (Adressraum + Registerwerte + Eintrag in der Prozesstabelle). Der Scheduler wechselt reihum → Quasi-Parallelität. Jeder Wechsel ist ein **Kontextwechsel**.',
    falle: 'Programm ≠ Prozess: Ein Programm ist die Datei, ein Prozess die laufende Instanz – ein Programm kann mehrere Prozesse haben. Kontextwechsel kosten Zeit (Register sichern, TLB ungültig).',
    siehe: ['t2-zustaende', 't2-sched']
  },
  't2-zustaende': {
    merke: 'Drei Zustände: **bereit** (wartet nur auf CPU), **laufend**, **blockiert** (wartet auf Ereignis). Vier Übergänge: bereit↔laufend (Scheduler), laufend→blockiert (warten), blockiert→bereit (Ereignis da).',
    falle: '**blockiert → laufend** gibt es nicht: Ist das Ereignis eingetreten, wird der Prozess erst **bereit** und wartet wieder auf den Scheduler.',
    siehe: ['t2-prozess'],
    sims: ['zustand']
  },
  't2-threads': {
    merke: 'Threads teilen sich **Adressraum, globale Variablen und offene Dateien**, haben aber eigenen **Stack, Befehlszähler, Register und Zustand**. ULT verwaltet der Prozess, KLT der Kernel.',
    falle: 'Bei **ULT** blockiert ein blockierender Systemaufruf den **ganzen Prozess** (der Kernel kennt die Threads nicht) – bei KLT nur den einen Thread.'
  },
  't2-race': {
    merke: 'Race Condition = Ergebnis hängt von der **zeitlichen Reihenfolge** ab. Schutz: **gegenseitiger Ausschluss** in kritischen Regionen – TSL (atomar, aber aktives Warten) oder Semaphor (BS blockiert Wartende).',
    falle: [
      'Eine einfache Sperrvariable reicht **nicht**: Zwischen Prüfen und Setzen kann umgeschaltet werden. Erst TSL macht beides **atomar**.',
      'Deadlock ≠ Verhungern: Beim Deadlock warten alle Beteiligten **gegenseitig** (Stillstand), beim Verhungern läuft das System weiter, nur einer kommt nie dran.'
    ],
    siehe: ['t2-rtos', 't2-sched']
  },
  't2-sched': {
    merke: 'FCFS: einfach, Konvoi-Effekt. SJF/SRTN: minimale mittlere Durchlaufzeit, Verhungern möglich. Round Robin: fair, kein Verhungern, aber Overhead durch Kontextwechsel.',
    falle: '**SJF ist nicht unterbrechend**, SRTN ist die unterbrechende Variante. Overhead bei RR = Wechselzeit / (Quantum + Wechselzeit) – nicht Wechsel / Quantum.',
    siehe: ['t2-prozess']
  },
  't2-rtos': {
    merke: 'Echtzeit braucht **unterbrechendes, prioritätsbasiertes** Scheduling. Prioritätsinversion: Hoch wartet auf Niedrig, Mittel verdrängt Niedrig. Lösung: **Priority Inheritance** (Niedrig erbt die hohe Priorität).',
    falle: 'Nicht „der hohe Prozess hat zu wenig Priorität“ – das Problem ist der **mittlere** Prozess, der den niedrigen mit der Sperre verdrängt (unbounded).'
  },
  't2-ipc': {
    merke: 'IPC = Datenaustausch zwischen abgeschotteten Prozessen. **Pipe**: Kanal, einseitig. **Named Pipe**: auch zwischen fremden Programmen. **Memory-Mapped File**: sehr schnell, braucht Semaphor. **Messages/Sockets**: auch übers Netz.',
    falle: 'Shared Memory/Memory-Mapped Files brauchen **zusätzliche Synchronisation** – sonst entstehen Race Conditions.',
    siehe: ['t2-race']
  },
  't2-speicher': {
    merke: 'Speicherabstraktion: jeder Prozess hat einen eigenen, bei 0 beginnenden **logischen Adressraum**. Swapping lagert **ganze** Prozesse aus – langsam und mit externer Fragmentierung.',
    falle: 'Swapping und Paging nicht gleichsetzen: Swapping = **ganzer Prozess**, Paging = **einzelne Seiten** fester Größe.',
    siehe: ['t2-paging']
  },
  't2-paging': {
    merke: 'Paging: virtueller Adressraum in **Seiten**, RAM in gleich große **Rahmen**. Die **MMU** übersetzt (mit **TLB** als Cache). Fehlt die Seite im RAM → **Page Fault** → BS lädt sie nach.',
    falle: 'Ein Page Fault ist **kein Fehler** im Programm, sondern ein normaler Interrupt. Paging hat **keine externe**, aber **interne** Fragmentierung (letzte Seite halb leer).',
    siehe: ['t2-ersetz', 't2-speicher']
  },
  't2-ersetz': {
    merke: 'FIFO wirft die älteste Seite raus, egal ob benutzt. **Second Chance/Clock** prüfen das **R-Bit**: R = 1 → verschonen und R := 0, R = 0 → ersetzen. Clock spart das Umhängen durch einen Zeiger im Ring.',
    falle: 'Beim Clock-Algorithmus wird bei R = 1 die Seite **nicht** ersetzt, sondern nur R gelöscht und der Zeiger weitergeschoben. Ist das **M-Bit** gesetzt, muss die Seite vor dem Ersetzen zurückgeschrieben werden.'
  },
  't2-fs': {
    merke: 'Dateien belegen immer **ganze Blöcke**. Kleine Blöcke für viele kleine Dateien (wenig Verschnitt), große Blöcke für große Dateien (weniger Verwaltung). NTFS: Inhaltsverzeichnis = **MFT**.',
    falle: 'MBR: max. **4 primäre** Partitionen und 2 TB; GPT: 128 Partitionen, Kopie der Tabelle am Ende. Sektor (physisch) ≠ Block/Cluster (Dateisystem).',
    siehe: ['t3-block']
  },
  't2-io': {
    merke: '**Polling**: CPU fragt ständig nach (verschwendet Zeit). **Interrupt**: Gerät meldet sich. **DMA**: Controller kopiert Gerät ↔ RAM selbst, die CPU bekommt nur am Ende einen Interrupt.',
    falle: 'Auch bei DMA gibt es noch Interrupts – aber **einen pro Block**, nicht pro Zeichen. Polling ist nur sinnvoll, wenn die CPU sonst nichts zu tun hat.'
  },
  't2-smp': {
    merke: 'SMP: alle CPUs gleichberechtigt; AMP: feste Rollen. Eigene Caches → **Cache-Kohärenz** nötig: **MESI** und **Bus Snooping** setzen veraltete Kopien auf Invalid.',
    falle: 'UMA/NUMA beschreibt den **Speicherzugriff** (gleich schnell vs. lokal/entfernt), SMP/AMP die **Rollenverteilung** der CPUs – nicht vermischen.'
  },
  't2-virt': {
    merke: '**Typ 1** (Bare Metal) läuft direkt auf der Hardware (Hyper-V, ESXi) → wenig Overhead. **Typ 2** (Hosted) läuft als Anwendung auf einem Wirts-BS → flexibel, für Tests. **Container** teilen sich den Kernel.',
    falle: 'Container sind **keine** VMs: Sie haben kein eigenes Gast-BS, nur isolierte Anwendungen auf einem gemeinsamen Kernel.',
    siehe: ['t3-hyperv']
  },
  't3-hyperv': {
    merke: 'Windows Server: Lizenz **pro Kern** + **CAL** je Benutzer/Gerät (+ RDS-CAL für Terminaldienste). Hyper-V ist ein **Typ-1-Hypervisor**.',
    falle: 'Version (Server 2022) ≠ Edition (Standard, Datacenter). Und CALs kommen **zusätzlich** zur Serverlizenz.',
    siehe: ['t2-virt']
  },
  't3-vm': {
    merke: 'Neue VM: **Generation 2** (UEFI), **statischer RAM** = Haken bei „Dynamischen Arbeitsspeicher“ entfernen, ISO im DVD-Laufwerk, DVD in der Startreihenfolge nach oben.',
    falle: 'Die Generation kann **nachträglich nicht geändert** werden. Bei Gen 2 muss beim Start der ISO sofort eine Taste gedrückt werden, sonst bootet sie nicht.'
  },
  't3-vmres': {
    merke: 'Prozessoranzahl und statischen RAM nur bei **ausgeschalteter** VM ändern: Herunterfahren → Einstellungen → Arbeitsspeicher/Prozessor → Übernehmen → Screenshots.',
    falle: 'Für RAID die zusätzlichen Platten **gleich groß** anlegen – bei Spiegel und RAID-5 bestimmt die kleinste Platte die nutzbare Größe.'
  },
  't3-netz': {
    merke: 'Ressourcen **in der VM** nachweisen (Task-Manager → Leistung), Name über Server-Manager/`sysdm.cpl` ändern (Neustart), IP mit `ipconfig /all` ansehen und in `ncpa.cpl` ändern.',
    falle: 'Task-Manager **auf dem Wirt** zeigt die echten Kerne – als Nachweis zählt nur die Ansicht **in der VM**.'
  },
  't3-disk': {
    merke: 'Datenträger → Partition → **Volume** (formatiert, mit Dateisystem). Für Software-RAID muss der Datenträger **dynamisch** sein.',
    falle: 'Windows nennt die Partition mit dem Bootloader **Systempartition** und die mit Windows (C:) **Startpartition** – genau umgekehrt zum Bauchgefühl.'
  },
  't3-raid': {
    merke: 'RAID-0: Summe, schnell, **nicht** ausfallsicher. RAID-1: Spiegel, Kapazität **einer** Platte. RAID-5: ≥ 3 Platten, Kapazität **n − 1**, eine darf ausfallen.',
    falle: 'RAID ersetzt **keine Datensicherung** – versehentlich gelöschte Dateien sind auf allen Platten gelöscht.'
  },
  't3-block': {
    merke: 'Für 1-MB-Druckdateien **64 KB** Zuordnungseinheit: 16 statt 256 Blöcke pro Datei, weniger Verwaltung, Verschnitt unter 6 %. Nachweis: `fsutil fsinfo ntfsinfo F:` → „Bytes pro Cluster“.',
    falle: 'Ohne **Begründung und Nachweis** gibt es keine vollen Punkte – die Blockgröße ist in der Datenträgerverwaltung nach dem Formatieren nicht mehr sichtbar.',
    siehe: ['t2-fs']
  },
  't3-user': {
    merke: 'Rechte an **Gruppen**, Personen in Gruppen. In der Domäne: **AGDLP** – Accounts → Globale Gruppen → Domänenlokale Gruppen → Permissions.',
    falle: 'Rechte direkt an einzelne Benutzer zu vergeben, funktioniert – kostet in der Klausur aber Punkte, weil es nicht wartbar ist.'
  },
  't3-rechte': {
    merke: 'NTFS gilt **immer**, Freigabe **nur übers Netz**. Übers Netz wirkt das **restriktivere** Recht. „Lokal und im Netz gleich, so niedrig wie möglich“ = beide auf **Ändern**.',
    falle: '**Vollzugriff** ist zu viel (erlaubt Rechte ändern und Besitz übernehmen). Und die Standardfreigabe „Jeder: Lesen“ muss entfernt werden.',
    siehe: ['t3-user']
  },
  't3-vss': {
    merke: 'Schattenkopien = **Snapshots** (Copy-on-Write, nur Differenzen). Kontingente = Speichergrenze **pro Benutzer und Volume** (Limit + Warnstufe).',
    falle: 'Schattenkopien liegen auf demselben Volume – sie **ersetzen keine Sicherung**. Kontingent nur „aktivieren“ reicht nicht: „Speicher verweigern, wenn Limit überschritten“ anhaken.'
  },
  't3-ad': {
    merke: 'DC: statische IP, **DNS auf sich selbst**, Rolle AD-Domänendienste, heraufstufen (neue Gesamtstruktur). Beitritt: Client-DNS auf den **DC** zeigen lassen, dann Domäne in `sysdm.cpl`.',
    falle: 'Schlägt der Domänenbeitritt fehl, ist fast immer der **DNS-Server** des Clients falsch (z. B. Router statt DC).'
  },
  't3-befehle': {
    merke: '`Win + R`: `diskmgmt.msc` (Datenträger), `lusrmgr.msc` (Benutzer/Gruppen), `ncpa.cpl` (Netzwerk), `sysdm.cpl` (Name/Domäne), `fsutil fsinfo ntfsinfo` (Blockgröße).',
    falle: '`dsa.msc` und `dnsmgmt.msc` gibt es nur auf dem **Domänencontroller** – auf einem Mitgliedsserver fehlen sie.'
  }
});
