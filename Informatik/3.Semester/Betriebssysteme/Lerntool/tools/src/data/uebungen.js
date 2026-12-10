/* =====================================================================
   uebungen.js · Aufgaben der v2: Richtig/Falsch mit Korrektur (tf),
   Fehler finden (bug), Bausteine (build) und Szenarien (mc mit Kontext).
   Sie ersetzen die früheren Freitextaufgaben (die als Prüfungsfragen-
   Karteikarten erhalten bleiben) – alles ist im Tool auswertbar.
   ===================================================================== */

/* ---------- Teil 1 · Rechnerarchitektur ---------- */
X({ id: 'tf_t1_arch', type: 'tf', st: 't1-arch', also: ['t1-vorteile', 't1-harvard'], title: 'Von Neumann oder Harvard?', items: [
  { s: 'Bei der Von-Neumann-Architektur liegen Befehle und Daten im **selben** Speicher.', ok: true, why: 'Genau das ist das Kennzeichen der VNA – ein gemeinsamer Speicher, ein gemeinsamer Bus.' },
  { s: 'Die Harvard-Architektur kann Befehl und Daten **gleichzeitig** laden.', ok: true, why: 'Getrennte Speicher mit je eigenem Bus erlauben parallele Zugriffe.' },
  { s: 'Die VNA ist schneller als Harvard, weil nur ein Bus verwaltet werden muss.', ok: false, fix: 'Die VNA ist **langsamer**, weil Befehle und Daten nacheinander über denselben Bus müssen.', why: 'Der gemeinsame Bus ist der Von-Neumann-Flaschenhals.' },
  { s: 'Ein Vorteil der VNA: Programme können im laufenden Betrieb wie Daten verändert werden.', ok: true, why: 'Befehle liegen als Daten im Speicher – statt fester Verdrahtung wie bei frühen Rechnern.' },
  { s: 'Heutige PCs sind reine Harvard-Rechner mit zwei getrennten Hauptspeichern.', ok: false, fix: 'Heutige PCs sind eine **modifizierte Harvard-Architektur**: ein gemeinsamer Hauptspeicher, aber getrennte L1-Caches und mehrere Kerne.', why: 'Getrennt ist nur der L1-Cache (L1i/L1d), nicht der Hauptspeicher.' }
] });
X({ id: 'tf_t1_wall', type: 'tf', st: 't1-memwall', also: ['t1-flaschenhals'], title: 'Flaschenhals, Memory Wall, Cache', items: [
  { s: 'Der Von-Neumann-Flaschenhals ist eine **konzeptionelle** Limitierung.', ok: true, why: 'Er folgt aus der Architektur selbst: alles über einen Bus.' },
  { s: 'Die Memory Wall entsteht, weil der Arbeitsspeicher zu **klein** ist.', ok: false, fix: 'Die Memory Wall entsteht, weil der DRAM viel **langsamer** schneller wird als die CPU (ca. 9 % vs. 60 % pro Jahr).', why: 'Es geht um Geschwindigkeit, nicht um Kapazität – die CPU wartet auf den RAM.' },
  { s: 'Cache besteht aus SRAM, das schneller, aber teurer als DRAM ist.', ok: true, why: 'Deshalb gibt es nur wenige KB bis MB Cache.' },
  { s: 'Northbridge und Southbridge sind eine Lösung gegen die Memory Wall.', ok: false, fix: 'Die Aufteilung in Northbridge (schnell) und Southbridge (langsam) ist eine Gegenstrategie zum **Von-Neumann-Flaschenhals**.', why: 'Die Bus-Unterteilung entlastet den gemeinsamen Bus; gegen die Memory Wall hilft der Cache.' },
  { s: 'Der TLB, der Browser-Cache und der DNS-Cache folgen demselben Prinzip wie der CPU-Cache.', ok: true, why: 'Häufig Benötigtes wird in einem schnellen Zwischenspeicher vorgehalten.' }
] });
X({ id: 'tf_t1_bus', type: 'tf', st: 't1-bus', title: 'Busbreite und Adressraum', items: [
  { s: 'Mit 32 Adressleitungen lassen sich **4 GB** adressieren.', ok: true, why: '2^32 = 2^2 · 2^30 = 4 GB.' },
  { s: 'Jede zusätzliche Adressleitung erhöht den Adressraum um 1 MB.', ok: false, fix: 'Jede zusätzliche Adressleitung **verdoppelt** den Adressraum.', why: 'Der Adressraum wächst mit 2^n, also exponentiell.' },
  { s: 'Der 8086 hatte 20 Adressleitungen und konnte damit 1 MB adressieren.', ok: true, why: '2^20 Byte = 1 MB.' },
  { s: 'Ein breiterer **Datenbus** vergrößert den adressierbaren Speicher.', ok: false, fix: 'Ein breiterer **Adressbus** vergrößert den adressierbaren Speicher; ein breiterer Datenbus überträgt mehr Bit pro Takt.', why: 'Adressbus = wohin, Datenbus = wie viel auf einmal.' },
  { s: 'Heutige 64-Bit-CPUs nutzen praktisch meist 48-Bit-Adressen, also 256 TB.', ok: true, why: '2^48 = 2^8 · 2^40 = 256 TB.' }
] });
X({ id: 'tf_t1_risc', type: 'tf', st: 't1-risc', title: 'CISC und RISC', items: [
  { s: 'CISC-Befehle werden per Microcode in mehreren Taktzyklen abgearbeitet.', ok: true, why: 'Die komplexen Befehle werden in Teilschritte zerlegt.' },
  { s: 'RISC-Prozessoren brauchen einen höheren Takt für dieselbe Leistung.', ok: false, fix: 'RISC erreicht bei **gleichem** Takt mehr Leistung; ein **niedrigerer** Takt reicht → weniger Energie und Wärme.', why: 'Ein Befehl pro Takt, kein Microcode-Interpreter.' },
  { s: 'Smartphones nutzen meist ARM, also RISC.', ok: true, why: 'Wenig Energie, wenig Wärme, lange Akkulaufzeit.' },
  { s: 'Heutige x86-CPUs arbeiten intern mit einem RISC-Kern.', ok: true, why: 'Nach außen bleibt die CISC-Schnittstelle, intern werden Befehle in einfache Mikrooperationen zerlegt.' },
  { s: 'Ein Vorteil von CISC: Programme brauchen mehr Register und sind dadurch schneller.', ok: false, fix: 'Ein Vorteil von CISC: Programme sind **kleiner** und brauchen **weniger** RAM und Register.', why: 'Ein komplexer Befehl ersetzt mehrere einfache.' }
] });

/* ---------- Teil 2 · Prozesse, Threads, Synchronisation ---------- */
X({ id: 'tf_t2_proz', type: 'tf', st: 't2-prozess', also: ['t2-zustaende'], title: 'Prozess, Kontextwechsel, Zustände', items: [
  { s: 'Ein Prozess ist ein Programm in Ausführung mit eigenem Adressraum.', ok: true, why: 'Dazu gehören Text, Daten, Heap, Stack, Registerwerte und der Eintrag in der Prozesstabelle.' },
  { s: 'Beim Kontextwechsel werden die Register des alten Prozesses im PCB gesichert.', ok: true, why: 'Nur so kann er später an derselben Stelle weiterlaufen.' },
  { s: 'Ein blockierter Prozess geht direkt in den Zustand „laufend“, sobald sein Ereignis eintritt.', ok: false, fix: 'Ein blockierter Prozess wird bei Eintritt des Ereignisses **bereit** und wartet dann auf den Scheduler.', why: 'Den Übergang blockiert → laufend gibt es nicht.' },
  { s: 'Ein Prozess im Zustand „bereit“ wartet nur noch auf die CPU.', ok: true, why: 'Alle anderen Voraussetzungen sind erfüllt.' },
  { s: 'Kontextwechsel kosten keine Zeit, weil sie in Hardware passieren.', ok: false, fix: 'Kontextwechsel sind **teuer**: Register sichern/laden, Seitentabelle wechseln, TLB und Caches werden kalt.', why: 'Deshalb erzeugt ein zu kleines Round-Robin-Quantum viel Overhead.' }
] });
X({ id: 'tf_t2_thr', type: 'tf', st: 't2-threads', title: 'Threads', items: [
  { s: 'Threads eines Prozesses teilen sich den Adressraum.', ok: true, why: 'Deshalb können sie ohne IPC auf dieselben Daten zugreifen.' },
  { s: 'Jeder Thread hat einen eigenen Stack und Befehlszähler.', ok: true, why: 'Sonst könnten sie nicht unabhängig voneinander ausgeführt werden.' },
  { s: 'Threads haben jeweils eigene globale Variablen.', ok: false, fix: 'Threads **teilen** globale Variablen und geöffnete Dateien.', why: 'Gemeinsame Daten sind der Sinn von Threads – und der Grund für Race Conditions.' },
  { s: 'Bei User-Level-Threads blockiert ein blockierender Systemaufruf nur den einen Thread.', ok: false, fix: 'Bei User-Level-Threads blockiert ein blockierender Systemaufruf den **ganzen Prozess**.', why: 'Der Kernel kennt ULTs nicht und blockiert den Prozess als Ganzes; bei KLT nur den Thread.' },
  { s: 'Threads erzeugen und umschalten geht schneller als bei Prozessen.', ok: true, why: 'Kein neuer Adressraum, weniger Kontext.' }
] });
X({ id: 'tf_t2_sync', type: 'tf', st: 't2-race', title: 'Race Condition und gegenseitiger Ausschluss', items: [
  { s: 'Eine Race Condition braucht Nebenläufigkeit **und** gemeinsame Daten.', ok: true, why: 'Ohne gemeinsame Daten kann sich nichts überschneiden.' },
  { s: 'Eine Sperrvariable allein verhindert Race Conditions sicher.', ok: false, fix: 'Eine einfache Sperrvariable reicht nicht: Zwischen **Prüfen und Setzen** kann umgeschaltet werden.', why: 'Erst ein atomarer Befehl wie TSL macht Prüfen + Setzen unteilbar.' },
  { s: 'TSL ist atomar, wartet aber aktiv (Spinlock).', ok: true, why: 'Der wartende Prozess prüft in einer Schleife und verbraucht CPU-Zeit.' },
  { s: 'Beim Semaphor warten Prozesse aktiv in einer Schleife.', ok: false, fix: 'Beim Semaphor werden wartende Prozesse vom BS **blockiert** und in eine Warteschlange gestellt.', why: 'Kein aktives Warten – das spart CPU-Zeit.' },
  { s: 'Eine kritische Region ist der Codeteil, der auf gemeinsame Daten zugreift.', ok: true, why: 'Genau dort muss gegenseitiger Ausschluss gelten.' }
] });
X({ id: 'tf_t2_dead', type: 'tf', st: 't2-race', also: ['t2-sched'], title: 'Deadlock oder Verhungern?', items: [
  { s: 'Für einen Deadlock müssen alle vier Coffman-Bedingungen gleichzeitig gelten.', ok: true, why: 'Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.' },
  { s: 'Bei einem Deadlock läuft das System weiter, nur ein Prozess kommt nie dran.', ok: false, fix: 'Das beschreibt **Verhungern**; beim Deadlock warten die Beteiligten **gegenseitig** aufeinander und keiner kommt weiter.', why: 'Deadlock = Stillstand der Beteiligten, Verhungern = Benachteiligung eines Einzelnen.' },
  { s: 'Bricht man eine der vier Bedingungen, ist kein Deadlock mehr möglich.', ok: true, why: 'z. B. Ressourcen immer in fester Reihenfolge anfordern → kein Zyklus.' },
  { s: 'Round Robin führt häufig zum Verhungern.', ok: false, fix: 'Round Robin ist **frei von Verhungern**, weil jeder Prozess reihum drankommt.', why: 'Verhungern droht bei SJF/SRTN, statischen Prioritäten und Multilevel Queue.' },
  { s: 'Aging (Priorität wartender Prozesse steigt mit der Zeit) hilft gegen Verhungern.', ok: true, why: 'So kommt auch ein niedriger Prozess irgendwann an die Reihe.' }
] });
X({ id: 'tf_t2_sched', type: 'tf', st: 't2-sched', title: 'Scheduling-Strategien', items: [
  { s: 'SJF ist nicht unterbrechend; SRTN ist die unterbrechende Variante.', ok: true, why: 'Bei SRTN verdrängt ein kürzerer neuer Job den laufenden.' },
  { s: 'SJF minimiert die mittlere Durchlaufzeit.', ok: true, why: 'Kurze Jobs warten nicht hinter langen.' },
  { s: 'FCFS vermeidet den Konvoi-Effekt.', ok: false, fix: 'Bei FCFS **entsteht** der Konvoi-Effekt: ein langer Job hält alle kurzen dahinter auf.', why: 'FCFS ist einfach, aber nicht kurz-job-freundlich.' },
  { s: 'Bei Quantum 4 ms und 1 ms Kontextwechsel gehen 25 % der CPU-Zeit verloren.', ok: false, fix: 'Es gehen **20 %** verloren: 1 ms von 5 ms (4 ms Quantum + 1 ms Wechsel).', why: 'Overhead = Wechselzeit / (Quantum + Wechselzeit).' },
  { s: 'Ein sehr großes Quantum lässt Round Robin praktisch wie FCFS arbeiten.', ok: true, why: 'Jeder Prozess ist fertig, bevor das Quantum abläuft.' }
] });
X({ id: 'tf_t2_rtos', type: 'tf', st: 't2-rtos', title: 'Echtzeit und Prioritätsinversion', items: [
  { s: 'Harte Echtzeit braucht unterbrechendes, prioritätsbasiertes Scheduling.', ok: true, why: 'Nur so bekommt der wichtigste Prozess garantiert sofort die CPU.' },
  { s: 'Bei der Prioritätsinversion wartet ein hoher Prozess auf eine Ressource, die ein niedriger hält.', ok: true, why: 'Die Sperre liegt beim niedrigen Prozess.' },
  { s: 'Unbounded wird die Inversion, weil der hohe Prozess zu oft unterbrochen wird.', ok: false, fix: 'Unbounded wird sie, weil ein **mittlerer** Prozess den **niedrigen** verdrängt, der die Sperre deshalb nicht freigeben kann.', why: 'Die Wartezeit des hohen Prozesses ist dann nicht mehr begrenzt.' },
  { s: 'Bei Priority Inheritance erbt der niedrige Prozess vorübergehend die hohe Priorität.', ok: true, why: 'So kann ihn der mittlere nicht verdrängen und er gibt die Sperre schnell frei.' },
  { s: 'Kooperatives Scheduling garantiert Echtzeit auch bei fehlerhaftem Code.', ok: false, fix: 'Kooperatives Scheduling garantiert Echtzeit **nur**, wenn alle Prozesse die CPU zuverlässig zurückgeben.', why: 'Gibt ein Prozess nicht ab, steht alles still.' }
] });
X({ id: 'tf_t2_ipc', type: 'tf', st: 't2-ipc', title: 'Interprozesskommunikation', items: [
  { s: 'Eine anonyme Pipe ist unidirektional.', ok: true, why: 'Für beide Richtungen braucht man zwei Pipes.' },
  { s: 'Memory-Mapped Files sind sehr schnell, brauchen aber Synchronisation.', ok: true, why: 'Mehrere Prozesse greifen direkt auf denselben Speicher zu → Semaphor nötig.' },
  { s: 'Prozesse können ohne BS-Hilfe direkt in den Speicher anderer Prozesse schreiben.', ok: false, fix: 'Prozesse sind abgeschottet; Datenaustausch geht nur über **IPC-Mechanismen des BS**.', why: 'Private Adressräume schützen Prozesse voreinander.' },
  { s: 'Named Pipes können auch zwischen verschiedenen Programmen genutzt werden.', ok: true, why: 'Sie haben einen Namen, über den sich auch fremde Prozesse verbinden.' }
] });

/* ---------- Teil 2 · Speicher ---------- */
X({ id: 'tf_t2_swap', type: 'tf', st: 't2-speicher', also: ['t2-paging'], title: 'Swapping oder Paging?', items: [
  { s: 'Swapping lagert ganze Prozesse auf die Festplatte aus.', ok: true, why: 'Swap Out / Swap In des kompletten Prozesses.' },
  { s: 'Swapping verursacht externe Fragmentierung.', ok: true, why: 'Unterschiedlich große Prozesse hinterlassen Lücken zwischen sich.' },
  { s: 'Paging hat weder interne noch externe Fragmentierung.', ok: false, fix: 'Paging hat **keine externe**, aber **interne** Fragmentierung (die letzte Seite ist meist nicht voll).', why: 'Feste Seitengröße verhindert Lücken zwischen Seiten, nicht innerhalb.' },
  { s: 'Mit Paging kann ein Prozess größer sein als der physische RAM.', ok: true, why: 'Nur die gerade benötigten Seiten müssen im RAM liegen.' },
  { s: 'Die Seitentabelle liegt im TLB, weil sie so klein ist.', ok: false, fix: 'Die Seitentabelle liegt im **RAM**; der TLB cacht nur die zuletzt genutzten Übersetzungen.', why: 'Seitentabellen sind zu groß für Register oder den TLB (< 256 Einträge).' }
] });
X({ id: 'tf_t2_pf', type: 'tf', st: 't2-paging', title: 'MMU, TLB und Page Fault', items: [
  { s: 'Die MMU übersetzt virtuelle in physikalische Adressen.', ok: true, why: 'Sie sitzt in der CPU und nutzt die Seitentabelle.' },
  { s: 'Ein Page Fault bedeutet, dass das Programm abstürzt.', ok: false, fix: 'Ein Page Fault ist ein **normaler Interrupt**: Die Seite fehlt im RAM und das BS lädt sie nach.', why: 'Erst ein Zugriff auf eine ungültige Adresse führt zum Absturz.' },
  { s: 'Der TLB ist ein Cache für Adressübersetzungen.', ok: true, why: 'Ohne ihn kostete jede Übersetzung bei vier Ebenen vier Speicherzugriffe.' },
  { s: 'Beim Kontextwechsel bleibt der TLB unverändert gültig.', ok: false, fix: 'Beim Kontextwechsel wird der TLB (ohne Tags) **ungültig**, weil der neue Prozess eine andere Seitentabelle hat.', why: 'Gleiche virtuelle Adressen zeigen bei einem anderen Prozess auf andere Rahmen.' },
  { s: 'Thrashing heißt: Das System ist fast nur noch mit Ein- und Auslagern beschäftigt.', ok: true, why: 'Zu viele Seitenfehler, weil der RAM für die aktiven Seiten nicht reicht.' }
] });
X({ id: 'tf_t2_ers', type: 'tf', st: 't2-ersetz', title: 'Seitenersetzung', items: [
  { s: 'FIFO ersetzt die älteste Seite, auch wenn sie gerade häufig benutzt wird.', ok: true, why: 'Das Alter sagt nichts über die Nutzung.' },
  { s: 'Clock ersetzt eine Seite mit R = 1 sofort.', ok: false, fix: 'Bei R = 1 setzt Clock das R-Bit auf **0** und schiebt den Zeiger weiter; ersetzt wird erst eine Seite mit **R = 0**.', why: 'Benutzte Seiten bekommen eine zweite Chance.' },
  { s: 'Clock ist effizienter als Second Chance, weil keine Liste umgehängt werden muss.', ok: true, why: 'Ein Zeiger läuft im Ring, statt Seiten ans Listenende zu verschieben.' },
  { s: 'Eine Seite mit M = 1 muss vor dem Ersetzen in die Auslagerungsdatei geschrieben werden.', ok: true, why: 'Sie wurde verändert (dirty); sonst gingen die Änderungen verloren.' },
  { s: 'Der optimale Algorithmus ist in der Praxis gut umsetzbar.', ok: false, fix: 'Der optimale Algorithmus ist **nicht realisierbar**, weil er die zukünftigen Zugriffe kennen müsste.', why: 'Er dient nur als Vergleichsmaßstab.' }
] });

/* ---------- Teil 2 · Dateisysteme, E/A, SMP, Virtualisierung ---------- */
X({ id: 'tf_t2_fs', type: 'tf', st: 't2-fs', title: 'Dateisysteme und Partitionen', items: [
  { s: 'Eine Datei belegt auf dem Datenträger immer ein Vielfaches der Blockgröße.', ok: true, why: 'Auch eine 1-Byte-Datei belegt einen ganzen Block.' },
  { s: 'Für viele kleine Dateien sind große Blöcke am besten.', ok: false, fix: 'Für viele kleine Dateien sind **kleine** Blöcke am besten (wenig Verschnitt).', why: 'Große Blöcke lohnen sich bei großen Dateien (weniger Verwaltungsaufwand).' },
  { s: 'Bei NTFS steht das Inhaltsverzeichnis in der Master File Table (MFT).', ok: true, why: 'Mit Kopie im MFT-Mirror.' },
  { s: 'Ein MBR kann bis zu 128 primäre Partitionen verwalten.', ok: false, fix: 'Ein MBR kann **4** primäre Partitionen verwalten (oder 3 + erweiterte); **GPT** kann 128.', why: 'Die MBR-Partitionstabelle hat nur 4 Einträge à 16 Byte.' },
  { s: 'Die kleinste sicherbare Einheit eines Image-Backups ist der Sektor.', ok: true, why: 'Images werden sektorweise erstellt, unabhängig vom Dateisystem.' }
] });
X({ id: 'tf_t2_io', type: 'tf', st: 't2-io', title: 'Polling, Interrupt, DMA', items: [
  { s: 'Beim Polling fragt die CPU das Gerät zyklisch ab.', ok: true, why: 'Sie verbringt viel Zeit in Warteschleifen.' },
  { s: 'Bei einem Interrupt meldet sich das Gerät von selbst bei der CPU.', ok: true, why: '„Beweislast umgekehrt“ – die CPU kann solange anderes tun.' },
  { s: 'Mit DMA gibt es gar keine Interrupts mehr.', ok: false, fix: 'Mit DMA gibt es nur noch **einen Interrupt pro Block** statt pro Zeichen.', why: 'Der DMA-Controller meldet das Ende der Übertragung.' },
  { s: 'Bei einem Interrupt sichert die CPU PSW und Programmzähler auf dem Stack.', ok: true, why: 'Danach springt sie in die Interrupt-Routine und kann später zurück.' },
  { s: 'Polling ist immer die effizienteste Lösung.', ok: false, fix: 'Polling ist nur sinnvoll, wenn die CPU **sonst nichts zu tun** hat (z. B. einfacher IoT-Sensor).', why: 'Sonst verschwendet es CPU-Zeit.' }
] });
X({ id: 'tf_t2_smp', type: 'tf', st: 't2-smp', title: 'Multiprozessorsysteme', items: [
  { s: 'Bei SMP sind alle CPUs gleichberechtigt und können auch BS-Code ausführen.', ok: true, why: 'Symmetrisch = keine festen Rollen.' },
  { s: 'Bei AMP übernimmt eine Master-CPU das Betriebssystem.', ok: true, why: 'Asymmetrisch = feste Rollen.' },
  { s: 'MESI sorgt für faires Scheduling zwischen den CPUs.', ok: false, fix: 'MESI sorgt für **Cache-Kohärenz**: jede CPU sieht die aktuelle Version einer Cache-Zeile.', why: 'Zustände Modified, Exclusive, Shared, Invalid.' },
  { s: 'NUMA bedeutet: jede CPU greift gleich schnell auf jeden Speicher zu.', ok: false, fix: 'Das ist **UMA**; bei **NUMA** ist lokaler Speicher schneller als entfernter.', why: 'Non-Uniform Memory Access.' },
  { s: 'Beim Bus Snooping beobachten die Caches den Bus und invalidieren veraltete Kopien.', ok: true, why: 'Snoopy Protocol.' }
] });
X({ id: 'tf_t2_virt', type: 'tf', st: 't2-virt', also: ['t3-hyperv'], title: 'Virtualisierung', items: [
  { s: 'Ein Typ-1-Hypervisor läuft direkt auf der Hardware.', ok: true, why: 'Bare Metal, z. B. Hyper-V, ESXi, KVM.' },
  { s: 'Ein Typ-2-Hypervisor hat weniger Overhead als Typ 1.', ok: false, fix: 'Ein Typ-2-Hypervisor hat **mehr** Overhead, weil er als Anwendung auf einem Wirts-BS läuft.', why: 'Dafür ist er hardwareunabhängig und gut für Tests.' },
  { s: 'Container bringen jeweils ein eigenes Gast-Betriebssystem mit.', ok: false, fix: 'Container **teilen sich den Kernel** des Wirts und isolieren nur Anwendung und Laufzeitumgebung.', why: 'Deshalb sind sie leichtgewichtiger als VMs.' },
  { s: 'Für eine historische Anwendung mit altem BS eignet sich ein Typ-2-Hypervisor.', ok: true, why: 'Er emuliert Standardhardware, für die das alte BS Treiber hat.' },
  { s: 'Bei VDI bekommt jeder Nutzer einen eigenen virtuellen PC im Rechenzentrum.', ok: true, why: 'Anders als beim Terminalserver, wo alle ein BS teilen.' }
] });

/* ---------- Teil 3 · Windows-Fallstudie ---------- */
X({ id: 'tf_t3_hv', type: 'tf', st: 't3-hyperv', also: ['t3-vm'], title: 'Hyper-V, Lizenzen, VM anlegen', items: [
  { s: 'Windows Server wird pro CPU-Kern lizenziert, zusätzlich braucht man CALs.', ok: true, why: 'CAL je Benutzer oder Gerät, RDS-CAL für Terminaldienste.' },
  { s: 'Generation 2 bedeutet BIOS-Firmware und MBR.', ok: false, fix: 'Generation 2 bedeutet **UEFI**, **GPT** und Secure Boot; Generation 1 steht für BIOS.', why: 'Die Generation lässt sich später nicht mehr ändern.' },
  { s: 'Statischer Arbeitsspeicher: Haken bei „Dynamischen Arbeitsspeicher aktivieren“ entfernen.', ok: true, why: 'Dann bekommt die VM fest den eingestellten Host-RAM.' },
  { s: 'Die Anzahl virtueller Prozessoren kann man bei laufender VM ändern.', ok: false, fix: 'Die Prozessoranzahl lässt sich nur bei **ausgeschalteter** VM ändern.', why: 'Also erst herunterfahren, dann Einstellungen ändern.' },
  { s: 'Version und Edition meinen dasselbe.', ok: false, fix: 'Version = Ausgabe (z. B. Server 2022), **Edition** = Funktionsumfang (Standard, Datacenter).', why: 'Beides wird in der Klausur getrennt abgefragt.' }
] });
X({ id: 'tf_t3_disk', type: 'tf', st: 't3-disk', also: ['t3-raid'], title: 'Datenträger, Volumes, RAID', items: [
  { s: 'Für Software-RAID unter Windows müssen die Datenträger dynamisch sein.', ok: true, why: 'Basisdatenträger kennen nur klassische Partitionen.' },
  { s: 'Die Partition mit Windows (C:) heißt bei Windows „Systempartition“.', ok: false, fix: 'C: heißt **Startpartition**; die **Systempartition** ist die EFI-Partition mit dem Bootloader.', why: 'Die Benennung ist genau umgekehrt zum Bauchgefühl.' },
  { s: 'RAID-1 mit zwei 10-GB-Platten ergibt 10 GB nutzbaren Platz.', ok: true, why: 'Gespiegelt: Kapazität einer Platte.' },
  { s: 'RAID-0 übersteht den Ausfall einer Platte.', ok: false, fix: 'RAID-0 ist **nicht ausfallsicher**: fällt eine Platte aus, sind alle Daten weg.', why: 'Es verteilt nur Streifen, ohne Redundanz.' },
  { s: 'RAID-5 braucht mindestens drei Platten und bietet n − 1 Platten Kapazität.', ok: true, why: 'Eine Plattenkapazität geht für die verteilte Parität drauf.' },
  { s: 'Ein RAID ersetzt die Datensicherung.', ok: false, fix: 'RAID schützt nur vor Plattenausfall und **ersetzt keine Sicherung**.', why: 'Gelöschte oder verschlüsselte Dateien sind auf allen Platten betroffen.' }
] });
X({ id: 'tf_t3_rechte', type: 'tf', st: 't3-rechte', also: ['t3-user'], title: 'Benutzer, Gruppen, Berechtigungen', items: [
  { s: 'NTFS-Berechtigungen gelten lokal und übers Netz.', ok: true, why: 'Sie hängen am Dateisystem.' },
  { s: 'Freigabeberechtigungen gelten auch bei lokaler Anmeldung.', ok: false, fix: 'Freigabeberechtigungen gelten **nur beim Zugriff übers Netz**.', why: 'Lokal wirkt allein NTFS.' },
  { s: 'Übers Netz wirkt das restriktivere der beiden Rechte.', ok: true, why: 'Man muss durch beide „Schlösser“.' },
  { s: '„So niedrig wie möglich“ zum Anlegen und Löschen heißt: Vollzugriff.', ok: false, fix: 'Es reicht **Ändern**; Vollzugriff erlaubt zusätzlich Rechte ändern und Besitz übernehmen.', why: 'Prinzip der minimalen Rechte.' },
  { s: 'Rechte vergibt man an Gruppen, nicht an Einzelpersonen.', ok: true, why: 'Wartbar und automatisierbar (AGDLP).' }
] });
X({ id: 'tf_t3_vss', type: 'tf', st: 't3-vss', title: 'Schattenkopien und Kontingente', items: [
  { s: 'Schattenkopien speichern nur die geänderten Blöcke (Copy-on-Write).', ok: true, why: 'Deshalb brauchen sie wenig Platz.' },
  { s: 'Schattenkopien ersetzen die Datensicherung.', ok: false, fix: 'Schattenkopien liegen auf demselben Volume und **ersetzen keine Sicherung**.', why: 'Fällt das Volume aus, sind auch die Schattenkopien weg.' },
  { s: 'Nutzer können Vorgängerversionen selbst über die Dateieigenschaften wiederherstellen.', ok: true, why: 'Registerkarte „Vorgängerversionen“.' },
  { s: 'Kontingente begrenzen den Speicherplatz pro Benutzer und Volume.', ok: true, why: 'Mit Limit und Warnstufe.' },
  { s: 'Ein Kontingent wird erst durchgesetzt, wenn man es nur aktiviert.', ok: false, fix: 'Zusätzlich muss **„Speicher bei Überschreitung des Kontingentlimits verweigern“** angehakt werden.', why: 'Sonst wird nur protokolliert.' }
] });

/* ---------- Fehler finden ---------- */
X({ id: 'bug_syscall', type: 'bug', st: 't2-syscall', lvl: 2, code: false, title: 'Ablauf eines Systemaufrufs: zwei Fehler', prompt: 'So beschreibt jemand den Ablauf von `WriteFile`. Welche Schritte sind falsch?', lines: [
  'Das Programm legt die Parameter (Datei, Puffer, Länge) bereit.',
  'Das Programm schaltet selbst in den Kernelmodus (Ring 0).',
  'Ein Trap/Software-Interrupt übergibt die Kontrolle an den Kernel.',
  'Der Kernel prüft, ob das Programm die Datei schreiben darf.',
  'Der Kernel bzw. der Treiber schreibt die Daten auf das Gerät.',
  'Das Programm bleibt danach im Kernelmodus und arbeitet dort weiter.'
], bad: {
  1: { fix: 'Das Programm löst einen Systemaufruf aus; den Wechsel in den Kernelmodus vollzieht die CPU/der Kernel.', why: 'Ein Programm im Benutzermodus darf sich nicht selbst privilegieren – genau das ist der Schutz.' },
  5: { fix: 'Nach dem Aufruf kehrt die CPU in den Benutzermodus (Ring 3) zurück.', why: 'Anwendungscode läuft nie im Kernelmodus.' }
} });
X({ id: 'bug_lock', type: 'bug', st: 't2-race', lvl: 3, title: 'Warum ist diese Sperre unsicher?', prompt: 'Zwei Threads führen diesen Code aus. Welche Zeile ist die Ursache dafür, dass trotzdem beide gleichzeitig in die kritische Region kommen können?', lines: [
  'while (lock == 1) { /* warten */ }',
  'lock = 1;',
  'zaehler = zaehler + 1;   // kritische Region',
  'lock = 0;'
], bad: {
  1: { fix: 'Prüfen und Setzen atomar machen: TSL lock  (bzw. Semaphor down/up)', why: 'Zwischen dem Prüfen in Zeile 1 und dem Setzen in Zeile 2 kann der Scheduler umschalten – beide Threads sehen lock = 0.' }
}, okwhy: { 0: 'Das Prüfen allein ist nicht falsch – falsch ist, dass Setzen getrennt davon passiert.', 2: 'Das ist die kritische Region selbst.', 3: 'Das Freigeben ist korrekt.' } });
X({ id: 'bug_irq', type: 'bug', st: 't2-io', lvl: 2, code: false, title: 'Interruptbehandlung: zwei Fehler', prompt: 'Ein hoch priorisierter Hardware-Interrupt trifft ein. Welche Schritte sind falsch beschrieben?', lines: [
  'Die CPU bricht den laufenden Befehl sofort mitten in der Ausführung ab.',
  'Die CPU bestätigt den Interrupt gegenüber dem Interrupt-Controller.',
  'PSW und Programmzähler werden auf dem Stack gesichert.',
  'Der Programmzähler wird mit der Adresse der Interrupt-Routine geladen.',
  'Die Interrupt-Routine bedient das Gerät.',
  'Der unterbrochene Prozess wird beendet, weil sein Kontext verloren ist.'
], bad: {
  0: { fix: 'Die CPU beendet zuerst den laufenden Befehl und reagiert dann.', why: 'Befehle sind unteilbar; unterbrochen wird zwischen zwei Befehlen.' },
  5: { fix: 'Der Kontext wird wiederhergestellt und der unterbrochene Prozess läuft weiter.', why: 'Genau dafür wurden PSW und PC gesichert.' }
} });
X({ id: 'bug_hv', type: 'bug', st: 't3-vmres', also: ['t3-netz'], lvl: 2, code: false, title: 'VM auf 4 CPUs und 8 GB statisch umstellen: zwei Fehler', lines: [
  'VM im Hyper-V-Manager herunterfahren, bis der Status „Aus“ ist.',
  'Rechtsklick → Einstellungen… → Arbeitsspeicher: 8192 MB.',
  'Haken „Dynamischen Arbeitsspeicher aktivieren“ setzen.',
  'Prozessor → Anzahl virtueller Prozessoren: 4 → Übernehmen.',
  'Nachweis: Task-Manager auf dem Wirt → Leistung → CPU.'
], bad: {
  2: { fix: 'Haken „Dynamischen Arbeitsspeicher aktivieren“ entfernen (= statischer RAM).', why: 'Statisch heißt: fest zugewiesen, nicht dynamisch.' },
  4: { fix: 'Nachweis: Task-Manager in der VM → Leistung → CPU („Virtuelle Prozessoren: 4“).', why: 'Auf dem Wirt sieht man die echten Kerne, nicht die der VM.' }
} });

/* ---------- Bausteine (Befehle zusammensetzen) ---------- */
X({ id: 'bd_fsutil', type: 'build', st: 't3-block', title: 'Blockgröße von F: nachweisen', prompt: 'Setze den Befehl zusammen, der die Clustergröße („Bytes pro Cluster“) des Volumes F: anzeigt.', sol: ['fsutil', 'fsinfo', 'ntfsinfo', 'F:'], extra: ['diskpart', 'volume', 'list', 'chkdsk'], why: '`fsutil fsinfo ntfsinfo` zeigt die NTFS-Details eines Volumes, darunter „Bytes pro Cluster“ – der Nachweis für die gewählte Zuordnungseinheit.' });
X({ id: 'bd_vss', type: 'build', st: 't3-vss', title: 'Speicherbereich für Schattenkopien festlegen', prompt: 'Schattenkopien von F: sollen auf F: liegen und höchstens 500 MB belegen.', sol: ['vssadmin', 'add', 'shadowstorage', '/for=F:', '/on=F:', '/maxsize=500MB'], alt: [['vssadmin', 'add', 'shadowstorage', '/on=F:', '/for=F:', '/maxsize=500MB']], extra: ['create', 'shadow', '/maxsize=500GB'], why: '`add shadowstorage` legt den Speicherbereich fest: `/for` = Volume, das gesichert wird, `/on` = wo die Kopien liegen, `/maxsize` = Grenze.' });
X({ id: 'bd_group', type: 'build', st: 't3-user', title: 'Lokale Gruppe per PowerShell anlegen', prompt: 'Lege die Gruppe „3D-Printing-Projekt“ an und nimm den Benutzer „mmuster“ auf – zwei Befehle, durch `;` getrennt.', sol: ['New-LocalGroup', '-Name', '"3D-Printing-Projekt"', ';', 'Add-LocalGroupMember', '-Group', '"3D-Printing-Projekt"', '-Member', '"mmuster"'], extra: ['New-LocalUser', 'Set-LocalGroup'], why: 'Erst die Gruppe mit `New-LocalGroup`, dann das Mitglied mit `Add-LocalGroupMember -Group … -Member …`.' });

/* ---------- Szenarien (Anwenden auf Prüfungsniveau) ---------- */
X({ id: 'sz_rover', type: 'mc', st: 't2-rtos', lvl: 3, title: 'Szenario: Der Rover setzt sich ständig zurück', ctx: 'Ein Echtzeitsystem hat drei Tasks: **H** (hoch, Datenbus-Verwaltung), **M** (mittel, Kommunikation, rechnet lange), **L** (niedrig, Wetterdaten). L hält gerade den Mutex für den Datenbus. H will den Bus nutzen und blockiert. M wird bereit. Ein Watchdog setzt das System zurück, wenn H zu lange nicht läuft.', prompt: 'Was passiert und was ist die richtige Gegenmaßnahme?', o: [
  'Unbounded Priority Inversion – Priority Inheritance für den Mutex aktivieren',
  'Deadlock – den Mutex durch eine Pipe ersetzen',
  'Verhungern von L – Round Robin einführen',
  'Bounded Priority Inversion – H eine noch höhere Priorität geben'
], c: 0, why: [
  'M verdrängt L, L kann den Mutex nicht freigeben, H wartet unbegrenzt. Mit Priority Inheritance läuft L mit Hs Priorität, gibt den Mutex frei, H läuft.',
  'Kein Deadlock: Es gibt keinen Kreis gegenseitigen Wartens; L könnte freigeben, wenn er nur liefe.',
  'L verhungert zwar kurz, aber das eigentliche Problem ist, dass H dadurch wartet – und RR zerstört die Echtzeitgarantien.',
  'Begrenzt wäre sie ohne M. Eine höhere Priorität für H ändert nichts, H wartet ja auf L.'
] });
X({ id: 'sz_rr', type: 'mc', st: 't2-sched', lvl: 3, title: 'Szenario: Quantum einstellen', ctx: 'Ein interaktiver Server nutzt Round Robin. Ein Kontextwechsel dauert **1 ms**. Das Quantum ist auf **2 ms** eingestellt. Nutzer klagen über schlechten Durchsatz.', prompt: 'Welche Aussage trifft zu?', o: [
  'Ein Drittel der CPU-Zeit geht für Kontextwechsel verloren – das Quantum vergrößern, z. B. auf 20–50 ms.',
  'Die Hälfte der CPU-Zeit geht verloren – das Quantum auf 1 ms verkleinern.',
  'Der Overhead ist vernachlässigbar – auf FCFS umstellen.',
  'Round Robin verursacht Verhungern – auf SJF umstellen.'
], c: 0, why: [
  '1 ms / (2 ms + 1 ms) ≈ 33 %. Ein größeres Quantum senkt den Anteil; zu groß würde RR aber zu FCFS.',
  'Overhead = 1/(2+1), nicht 1/2. Ein kleineres Quantum macht es noch schlimmer.',
  'Ein Drittel ist nicht vernachlässigbar; FCFS verschlechtert die Reaktionszeit für interaktive Nutzer.',
  'RR ist verhungerungsfrei; SJF könnte lange Jobs verhungern lassen.'
] });
X({ id: 'sz_dead', type: 'mc', st: 't2-race', lvl: 3, title: 'Szenario: Scanner und Drucker', ctx: 'Prozess A belegt den **Scanner** und fordert den **Drucker** an. Prozess B belegt den **Drucker** und fordert den **Scanner** an. Beide Geräte können nur exklusiv genutzt und nicht entzogen werden.', prompt: 'Welche Maßnahme verhindert diesen Deadlock dauerhaft mit dem geringsten Eingriff?', o: [
  'Alle Prozesse fordern Geräte in derselben festen Reihenfolge an (erst Scanner, dann Drucker).',
  'Dem Scheduler ein kleineres Quantum geben.',
  'Beide Prozesse mit höherer Priorität starten.',
  'Den Scanner durch eine Pipe an B weiterreichen.'
], c: 0, why: [
  'Feste Reihenfolge bricht die Bedingung **Circular Wait** – ein Kreis kann nicht entstehen.',
  'Das Quantum ändert nichts an den gehaltenen Ressourcen.',
  'Prioritäten lösen kein gegenseitiges Warten.',
  'Exklusive Geräte lassen sich nicht einfach teilen; das bricht keine Bedingung sauber.'
] });
X({ id: 'sz_raid', type: 'mc', st: 't3-raid', lvl: 3, title: 'Szenario: Drei Platten, eine darf ausfallen', ctx: 'Ein Server hat drei neue Platten à **2 TB**. Gefordert: möglichst viel nutzbarer Platz, der Ausfall **einer** Platte darf keine Daten kosten. Kein RAID-Controller vorhanden.', prompt: 'Welche Lösung passt?', o: [
  'RAID-5-Volume als Software-RAID auf dynamischen Datenträgern – 4 TB nutzbar',
  'Stripesetvolume (RAID-0) – 6 TB nutzbar',
  'Gespiegeltes Volume über alle drei Platten – 2 TB nutzbar',
  'Übergreifendes Volume – 6 TB nutzbar'
], c: 0, why: [
  'RAID-5: n − 1 = 2 · 2 TB = 4 TB, eine Platte darf ausfallen; ohne Controller als Software-RAID.',
  'RAID-0 ist nicht ausfallsicher.',
  'Spiegel geht unter Windows mit genau zwei Platten und bietet weniger Platz.',
  'Übergreifend ist nicht ausfallsicher.'
] });
X({ id: 'sz_share', type: 'mc', st: 't3-rechte', lvl: 3, title: 'Szenario: Projektordner freigeben', ctx: 'Der Ordner `F:\\Druckdaten` soll für die Gruppe **3D-Printing-Projekt** lokal und im Netz **gleich** nutzbar sein: Dateien anlegen, ändern, löschen – aber **so wenig Rechte wie möglich**. Alle anderen sollen nichts sehen.', prompt: 'Welche Einstellung erfüllt das?', o: [
  'Freigabe: Jeder entfernen, Gruppe „Ändern“ · NTFS: Vererbung deaktivieren, Benutzer entfernen, Gruppe „Ändern“',
  'Freigabe: Jeder „Vollzugriff“ · NTFS: Gruppe „Ändern“',
  'Freigabe: Gruppe „Lesen“ · NTFS: Gruppe „Vollzugriff“',
  'Freigabe: Gruppe „Vollzugriff“ · NTFS: Gruppe „Vollzugriff“'
], c: 0, why: [
  'Beide Schlösser auf derselben Stufe → lokal und im Netz gleich; Ändern genügt zum Anlegen und Löschen.',
  '„Jeder: Vollzugriff“ auf der Freigabe widerspricht den minimalen Rechten, und ohne deaktivierte Vererbung behalten andere Benutzer geerbte NTFS-Rechte – sie sähen die Daten.',
  'Im Netz wirkt das restriktivere „Lesen“, lokal Vollzugriff → nicht gleich und zu viel.',
  'Vollzugriff erlaubt Rechte ändern und Besitz übernehmen – mehr als nötig.'
] });
