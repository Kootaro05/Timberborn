/* =====================================================================
   Zusätzliche Grafiken (je mit Diagramm-Baukasten-Übung) für Stationen,
   die bisher nur Text hatten. addG hängt die Grafik an die Station an.
   ===================================================================== */
function addG(stId, gid) { const s = DATA.stations.find(z => z.id === stId); s.g = [].concat(s.g || [], gid); }

G('g_bus', { w: 520, h: 300, title: 'Adress- und Datenbus', hint: 'n Adressleitungen → 2ⁿ Adressen.',
  nodes: [
    { id: 'cpu', x: 10, y: 90, w: 120, h: 110, t: 'CPU', k: 'accent', ans: 'CPU', tip: 'Legt die Adresse auf den Adressbus und liest/schreibt über den Datenbus.' },
    { id: 'ram', x: 390, y: 60, w: 120, h: 170, t: 'Arbeits-\nspeicher\n2ⁿ Zellen\nà 1 Byte', ans: 'Arbeitsspeicher', tip: 'Jede Adresse zeigt auf genau ein Byte → Adressraum = 2ⁿ Byte.' },
    { id: 'adr', x: 150, y: 70, w: 220, h: 34, t: 'Adressbus · n Leitungen', k: 'label', ans: 'Adressbus (n Leitungen)', tip: 'Eine Leitung je Bit; jede zusätzliche Leitung [[verdoppelt]] den Adressraum. 20 → 1 MB, 32 → 4 GB, 48 → 256 TB.' },
    { id: 'dat', x: 150, y: 186, w: 220, h: 34, t: 'Datenbus · Busbreite', k: 'label', ans: 'Datenbus (Busbreite)', tip: 'Wie viele Bit pro Takt parallel [[übertragen]] werden: 64 Bit = 8 Byte pro Transfer.' }
  ],
  lines: [{ d: 'M130,120 L388,120', a: 'e', c: 'ind' }, { d: 'M130,170 L388,170', a: 'b', c: 'grn' }],
  texts: [{ x: 260, y: 258, t: 'n = 20 → 1 MB · n = 32 → 4 GB · n = 48 → 256 TB', c: 'sm' }, { x: 260, y: 280, t: 'jede zusätzliche Adressleitung verdoppelt den Adressraum', c: 'sm' }]
});
addG('t1-bus', 'g_bus');
X({ id: 's_bus', type: 'slots', st: 't1-bus', g: 'g_bus', title: 'Busse beschriften', prompt: 'Welcher Bus bestimmt den Adressraum, welcher den Durchsatz?', extra: ['Steuerwerk'] });

G('g_cisc', { w: 520, h: 300, title: 'CISC vs. RISC: Weg eines Befehls', hint: 'Oben interpretiert, unten fest verdrahtet.',
  nodes: [
    { id: 'c1', x: 10, y: 36, w: 110, h: 60, t: 'Maschinen-\nbefehl', k: 'soft', tip: 'Komplexer CISC-Befehl, einer von ca. 300.' },
    { id: 'c2', x: 140, y: 36, w: 130, h: 60, t: 'Microcode-\nSpeicher', k: 'amber', ans: 'Microcode', tip: 'Separater, bei der Herstellung fest programmierter Speicher; [[interpretiert]] den Befehl.' },
    { id: 'c3', x: 290, y: 36, w: 110, h: 60, t: 'Mikro-\nbefehle', ans: 'Mikrobefehle', tip: 'Der Befehl wird in einfache Teilschritte [[zerlegt]].' },
    { id: 'c4', x: 420, y: 36, w: 90, h: 60, t: 'mehrere\nTakte', k: 'red', ans: 'mehrere Takte', tip: 'Mehrere Taktzyklen pro Befehl → weniger Leistung bei gleichem Takt.' },
    { id: 'r1', x: 10, y: 186, w: 110, h: 60, t: 'einfacher\nBefehl', k: 'soft', tip: 'Einer von ca. 100 einfachen RISC-Befehlen.' },
    { id: 'r2', x: 140, y: 186, w: 260, h: 60, t: 'fest verdrahtetes Steuerwerk', k: 'green', ans: 'fest verdrahtetes Steuerwerk', tip: 'Kein Interpreter, kein Microcode.' },
    { id: 'r4', x: 420, y: 186, w: 90, h: 60, t: '1 Takt', k: 'green', ans: '1 Takt', tip: 'Ein Befehl pro Takt → mehr Leistung, niedrigerer Takt reicht → weniger Energie.' }
  ],
  lines: [{ d: 'M120,66 L138,66', a: 'e' }, { d: 'M270,66 L288,66', a: 'e' }, { d: 'M400,66 L418,66', a: 'e' }, { d: 'M120,216 L138,216', a: 'e' }, { d: 'M400,216 L418,216', a: 'e' }],
  texts: [{ x: 10, y: 24, t: 'CISC (x86 klassisch)', c: 'b', a: 'start' }, { x: 10, y: 174, t: 'RISC (ARM)', c: 'b', a: 'start' }, { x: 260, y: 130, t: '~300 komplexe Befehle · kurze Programme · viel Energie', c: 'sm' }, { x: 260, y: 280, t: '~100 einfache Befehle · mehr Leistung pro Takt · wenig Energie', c: 'sm' }]
});
addG('t1-risc', 'g_cisc');
X({ id: 's_cisc', type: 'slots', st: 't1-risc', g: 'g_cisc', title: 'CISC- und RISC-Pipeline bauen', prompt: 'Wie wird ein Befehl jeweils ausgeführt?' });

G('g_bs', { w: 520, h: 320, title: 'Die zwei Kernaufgaben', hint: 'Das BS sitzt zwischen Anwendungen und Hardware.',
  nodes: [
    { id: 'apps', x: 10, y: 10, w: 330, h: 56, t: 'Anwendungen (Word, Browser, Spiele)', k: 'soft', ans: 'Anwendungen', tip: 'Sehen nur einheitliche Schnittstellen (Systemaufrufe), nie die echte Hardware.' },
    { id: 'bs', x: 10, y: 110, w: 330, h: 90, t: 'Betriebssystem', k: 'accent', ans: 'Betriebssystem', tip: 'Steuert alle physischen Komponenten und macht sie verfügbar.' },
    { id: 'hw', x: 10, y: 244, w: 330, h: 56, t: 'Hardware: CPU, RAM, Platte, Geräte', k: 'soft', ans: 'Hardware', tip: 'Uneinheitlich, herstellerabhängig, kompliziert.' },
    { id: 'abs', x: 360, y: 60, w: 150, h: 70, t: 'Abstraktion\neinheitliche\nSchnittstellen', k: 'green', ans: 'Abstraktion der Hardware', tip: 'Kernaufgabe 1: Hardware [[abstrahieren]], zwischen App und Hardware [[vermitteln]].' },
    { id: 'res', x: 360, y: 180, w: 150, h: 70, t: 'Ressourcen\nverwalten +\nzuteilen', k: 'amber', ans: 'Ressourcenverwaltung', tip: 'Kernaufgabe 2: CPU, RAM, Festspeicher fair [[zuteilen]], ggf. [[priorisieren]].' }
  ],
  lines: [{ d: 'M175,66 L175,108', a: 'b' }, { d: 'M175,200 L175,242', a: 'b' }, { d: 'M340,140 L358,100', a: 'e' }, { d: 'M340,170 L358,210', a: 'e' }],
  texts: [{ x: 186, y: 92, t: 'Systemaufrufe', c: 'sm', a: 'start' }, { x: 186, y: 226, t: 'Treiber', c: 'sm', a: 'start' }]
});
addG('t2-def', 'g_bs');
X({ id: 's_bs', type: 'slots', st: 't2-def', g: 'g_bs', title: 'Schichten und Kernaufgaben', prompt: 'Wo sitzt das BS, und was sind seine zwei Kernaufgaben?', extra: ['Firmware-Update'] });

G('g_boot', { w: 520, h: 280, title: 'Vom Einschalten zum Login', hint: 'Die Kette läuft im Uhrzeigersinn.',
  nodes: [
    { id: 's1', x: 10, y: 20, w: 150, h: 60, t: 'Strom an', k: 'soft', tip: 'CPU startet an einer festen Adresse im Firmware-ROM.' },
    { id: 's2', x: 185, y: 20, w: 150, h: 60, t: 'Firmware startet\n(BIOS/UEFI)', k: 'accent', ans: 'Firmware (BIOS/UEFI)', tip: 'Firmware [[interagiert]] unmittelbar mit der Hardware.' },
    { id: 's3', x: 360, y: 20, w: 150, h: 60, t: 'POST\nprüft Hardware', ans: 'POST', tip: 'Power-On Self Test [[prüft]] und [[initialisiert]] die Komponenten.' },
    { id: 's4', x: 360, y: 150, w: 150, h: 60, t: 'Boot-Loader\n(MBR bzw. EFI)', ans: 'Boot-Loader', tip: 'BIOS: Boot Code im MBR → Boot-Sektor der aktiven Partition. UEFI: Bootloader auf der EFI-Systempartition.' },
    { id: 's5', x: 185, y: 150, w: 150, h: 60, t: 'Kernel wird\ngeladen', k: 'green', ans: 'Kernel laden', tip: 'Ab hier übernimmt das Betriebssystem.' },
    { id: 's6', x: 10, y: 150, w: 150, h: 60, t: 'Dienste +\nAnmeldung', k: 'soft', tip: 'Dienste/Daemons starten, Login.' }
  ],
  lines: [{ d: 'M160,50 L183,50', a: 'e' }, { d: 'M335,50 L358,50', a: 'e' }, { d: 'M435,80 L435,148', a: 'e' }, { d: 'M358,180 L337,180', a: 'e' }, { d: 'M183,180 L162,180', a: 'e' }],
  texts: [{ x: 260, y: 250, t: 'UEFI: grafisch, Netzwerk-Boot, GPT · BIOS: ROM, MBR, Pufferbatterie', c: 'sm' }]
});
addG('t2-firmware', 'g_boot');
X({ id: 's_boot', type: 'slots', st: 't2-firmware', g: 'g_boot', title: 'Startkette einsetzen', prompt: 'Was passiert zwischen „Strom an“ und Anmeldung?', extra: ['Page Fault'] });

G('g_threads', { w: 520, h: 330, title: 'Threads in einem Prozess', hint: 'Oben gemeinsam, unten pro Thread.',
  nodes: [
    { id: 'p', x: 10, y: 10, w: 500, h: 310, t: 'Prozess (ein Adressraum)', k: 'group', tip: 'Alle Threads leben im selben Adressraum des Prozesses.' },
    { id: 'code', x: 24, y: 40, w: 150, h: 50, t: 'Code', k: 'accent', ans: 'Code (gemeinsam)', tip: 'Programmcode – gemeinsam.' },
    { id: 'dat', x: 185, y: 40, w: 150, h: 50, t: 'globale Daten', k: 'accent', ans: 'globale Variablen (gemeinsam)', tip: 'Globale Variablen – gemeinsam, deshalb Synchronisation nötig (Race Conditions!).' },
    { id: 'fil', x: 346, y: 40, w: 150, h: 50, t: 'offene Dateien', k: 'accent', ans: 'offene Dateien (gemeinsam)', tip: 'Geöffnete Dateien – gemeinsam.' },
    { id: 't1', x: 24, y: 126, w: 150, h: 180, t: 'Thread 1', k: 'group', tip: 'Eigener Ausführungsstrang.' },
    { id: 't2', x: 185, y: 126, w: 150, h: 180, t: 'Thread 2', k: 'group', tip: 'z. B. Auto-Speichern im Hintergrund.' },
    { id: 't3', x: 346, y: 126, w: 150, h: 180, t: 'Thread 3', k: 'group', tip: 'z. B. Oberfläche bleibt reaktiv.' },
    { id: 'st1', x: 34, y: 156, w: 130, h: 40, t: 'Stack', k: 'amber', ans: 'Stack', tip: 'Eigener Stack je Thread.' },
    { id: 'rg1', x: 34, y: 204, w: 130, h: 40, t: 'Register', k: 'amber', ans: 'Register', tip: 'Eigene Registerwerte.' },
    { id: 'pz1', x: 34, y: 252, w: 130, h: 40, t: 'Befehlszähler', k: 'amber', ans: 'Befehlszähler', tip: 'Eigener Befehlszähler (wo steht der Thread gerade?).' },
    { id: 'st2', x: 195, y: 156, w: 130, h: 40, t: 'Stack', k: 'amber' }, { id: 'rg2', x: 195, y: 204, w: 130, h: 40, t: 'Register', k: 'amber' }, { id: 'pz2', x: 195, y: 252, w: 130, h: 40, t: 'Befehlszähler', k: 'amber' },
    { id: 'st3', x: 356, y: 156, w: 130, h: 40, t: 'Stack', k: 'amber' }, { id: 'rg3', x: 356, y: 204, w: 130, h: 40, t: 'Register', k: 'amber' }, { id: 'pz3', x: 356, y: 252, w: 130, h: 40, t: 'Befehlszähler', k: 'amber' }
  ],
  texts: [{ x: 260, y: 112, t: 'gemeinsam genutzt von allen Threads', c: 'sm' }]
});
addG('t2-threads', 'g_threads');
X({ id: 's_threads', type: 'slots', st: 't2-threads', g: 'g_threads', title: 'Was ist gemeinsam, was pro Thread?', prompt: 'Bestücke die gemeinsame Zeile und Thread 1.', extra: ['Prozesstabelle'] });

G('g_queue', { w: 520, h: 300, title: 'Warteschlangen des Schedulers', hint: 'Bereit → CPU → (Quantum um) zurück oder blockiert.',
  nodes: [
    { id: 'neu', x: 10, y: 40, w: 90, h: 44, t: 'neu', k: 'soft', tip: 'Nach Zulassung in die Bereit-Warteschlange.' },
    { id: 'rq', x: 120, y: 34, w: 200, h: 56, t: 'Bereit-Warteschlange\nA · B · C', k: 'accent', ans: 'Bereit-Warteschlange', tip: 'Prozesse, die nur auf die CPU warten. FCFS/RR: vorn wird gewählt; SJF: kürzester.' },
    { id: 'sch', x: 340, y: 34, w: 80, h: 56, t: 'Scheduler', k: 'amber', ans: 'Scheduler', tip: '[[teilt]] die CPU nach Regeln [[zu]].' },
    { id: 'cpu', x: 440, y: 34, w: 72, h: 56, t: 'CPU', k: 'green', ans: 'CPU', tip: 'Führt genau einen Prozess aus.' },
    { id: 'blk', x: 170, y: 190, w: 200, h: 56, t: 'Warteschlange\nblockiert (I/O)', k: 'red', ans: 'Warteschlange der Blockierten', tip: 'Prozesse, die auf ein Ereignis warten – bekommen keine CPU.' },
    { id: 'lq', x: 260, y: 146, w: 150, h: 26, t: 'Quantum abgelaufen', k: 'label', tip: 'Round Robin: hinten wieder [[anstellen]].' },
    { id: 'li', x: 384, y: 224, w: 126, h: 26, t: 'wartet auf E/A', k: 'label', tip: 'laufend → blockiert.' },
    { id: 'le', x: 10, y: 150, w: 124, h: 26, t: 'Ereignis tritt ein', k: 'label', tip: 'blockiert → bereit.' }
  ],
  lines: [{ d: 'M100,62 L118,62', a: 'e' }, { d: 'M320,62 L338,62', a: 'e' }, { d: 'M420,62 L438,62', a: 'e' }, { d: 'M470,90 L470,140 L230,140 L230,92', a: 'e', c: 'ind' }, { d: 'M500,90 L500,218 L372,218', a: 'e', c: 'red' }, { d: 'M168,218 L140,218 L140,92', a: 'e', c: 'grn' }],
  texts: [{ x: 260, y: 288, t: 'RR: hinten anstellen · SJF: kürzester zuerst · Priority: höchste zuerst', c: 'sm' }]
});
addG('t2-sched', 'g_queue');
X({ id: 's_queue', type: 'slots', st: 't2-sched', g: 'g_queue', title: 'Scheduler-Warteschlangen', prompt: 'Setze Warteschlangen, Scheduler und CPU ein.' });

G('g_ipc', { w: 520, h: 330, title: 'Drei Wege der IPC', hint: 'Kanal, gemeinsamer Speicher, Netzwerkendpunkt.',
  nodes: [
    { id: 'a1', x: 10, y: 30, w: 90, h: 40, t: 'Prozess A', k: 'soft', tip: 'Schreibt in die Pipe.' },
    { id: 'pipe', x: 150, y: 30, w: 220, h: 40, t: 'Pipe (Kanal) →', k: 'accent', ans: 'Pipe', tip: 'Unidirektional; Named Pipe auch bidirektional.' },
    { id: 'b1', x: 420, y: 30, w: 90, h: 40, t: 'Prozess B', k: 'soft', tip: 'Liest aus der Pipe.' },
    { id: 'a2', x: 10, y: 120, w: 90, h: 40, t: 'Prozess A', k: 'soft', tip: 'Blendet den Bereich ein.' },
    { id: 'shm', x: 170, y: 110, w: 180, h: 60, t: 'gemeinsamer\nRAM-Bereich', k: 'amber', ans: 'Shared Memory', tip: 'Sehr schnell, weitgehend ohne Kernel.' },
    { id: 'sem', x: 200, y: 178, w: 120, h: 26, t: 'Semaphor schützt', k: 'label', ans: 'Semaphor', tip: 'Ohne Synchronisation drohen Race Conditions.' },
    { id: 'b2', x: 420, y: 120, w: 90, h: 40, t: 'Prozess B', k: 'soft', tip: 'Greift auf denselben Bereich zu.' },
    { id: 'a3', x: 10, y: 240, w: 90, h: 40, t: 'Prozess A', k: 'soft', tip: 'Client.' },
    { id: 's1', x: 110, y: 240, w: 90, h: 40, t: 'IP:Port', k: 'green', ans: 'Socket', tip: 'Endpunkt aus IP-Adresse und Port.' },
    { id: 'net', x: 215, y: 236, w: 90, h: 48, t: 'Netz', k: 'soft', tip: 'TCP/IP – auch über Rechnergrenzen.' },
    { id: 's2', x: 320, y: 240, w: 90, h: 40, t: 'IP:Port', k: 'green', tip: 'Gegenstelle.' },
    { id: 'b3', x: 420, y: 240, w: 90, h: 40, t: 'Prozess B', k: 'soft', tip: 'Server.' }
  ],
  lines: [{ d: 'M100,50 L148,50', a: 'e' }, { d: 'M370,50 L418,50', a: 'e' }, { d: 'M100,140 L168,140', a: 'b' }, { d: 'M352,140 L418,140', a: 'b' }, { d: 'M100,260 L108,260', a: 'b' }, { d: 'M200,260 L213,260', a: 'b' }, { d: 'M305,260 L318,260', a: 'b' }, { d: 'M410,260 L418,260', a: 'b' }],
  texts: [{ x: 260, y: 92, t: 'A schreibt, B liest – unidirektional', c: 'sm' }, { x: 260, y: 318, t: 'Socket: Endpunkt aus IP-Adresse + Port, auch übers Netzwerk', c: 'sm' }]
});
addG('t2-ipc', 'g_ipc');
X({ id: 's_ipc', type: 'slots', st: 't2-ipc', g: 'g_ipc', title: 'IPC-Verfahren erkennen', prompt: 'Welches Verfahren ist welches – und was schützt Shared Memory?', extra: ['Message Queue'] });

G('g_swap', { w: 520, h: 320, title: 'Swapping', hint: 'Ganze Prozesse wandern zwischen RAM und Platte.',
  nodes: [
    { id: 'ram', x: 10, y: 10, w: 200, h: 300, t: 'RAM', k: 'group', tip: 'Prozesse liegen zusammenhängend im physischen Speicher.' },
    { id: 'os', x: 24, y: 36, w: 172, h: 40, t: 'Betriebssystem', k: 'soft', tip: 'Liegt fest im RAM.' },
    { id: 'pa', x: 24, y: 84, w: 172, h: 60, t: 'Prozess A', k: 'accent', tip: 'Gerade aktiv.' },
    { id: 'gap', x: 24, y: 152, w: 172, h: 30, t: 'Lücke', k: 'red', ans: 'externe Fragmentierung', tip: 'Zu klein für einen neuen Prozess – **externe Fragmentierung**.' },
    { id: 'pc', x: 24, y: 190, w: 172, h: 50, t: 'Prozess C', k: 'accent', tip: 'Aktiv.' },
    { id: 'fr', x: 24, y: 248, w: 172, h: 50, t: '(frei)', k: 'soft', tip: 'Freier Bereich.' },
    { id: 'disk', x: 330, y: 110, w: 180, h: 110, t: 'Festplatte\n(Swap-Bereich)\nProzess B', k: 'amber', ans: 'Festplatte (Swap-Bereich)', tip: 'Ca. 100.000-mal langsamer als RAM.' },
    { id: 'out', x: 222, y: 92, w: 96, h: 28, t: 'Swap Out', k: 'label', ans: 'Swap Out', tip: 'Inaktiven Prozess komplett [[auslagern]].' },
    { id: 'in', x: 222, y: 210, w: 96, h: 28, t: 'Swap In', k: 'label', ans: 'Swap In', tip: 'Prozess wieder [[einlagern]] – evtl. an anderer Stelle.' }
  ],
  lines: [{ d: 'M198,126 L328,146', a: 'e', c: 'red' }, { d: 'M328,192 L198,206', a: 'e', c: 'grn' }],
  texts: [{ x: 420, y: 252, t: 'ganzer Prozess wandert', c: 'sm' }, { x: 420, y: 270, t: 'Paging: nur einzelne Seiten', c: 'sm' }]
});
addG('t2-speicher', 'g_swap');
X({ id: 's_swap', type: 'slots', st: 't2-speicher', g: 'g_swap', title: 'Swapping beschriften', prompt: 'Richtung der Auslagerung und das Fragmentierungsproblem.', extra: ['Seitenrahmen'] });

G('g_clock', { w: 520, h: 360, title: 'Clock-Algorithmus', hint: 'Der Zeiger wandert im Kreis, die Liste bleibt, wie sie ist.',
  nodes: [
    { id: 'f0', x: 218, y: 38, w: 84, h: 44, t: 'A · R=1', k: 'green', tip: 'Zeiger steht hier: R = 1 → zweite Chance, R := 0, weiter.' },
    { id: 'f1', x: 322, y: 98, w: 84, h: 44, t: 'B · R=0', k: 'red', tip: 'R = 0 → **wird ersetzt**, sobald der Zeiger hier ankommt.' },
    { id: 'f2', x: 322, y: 218, w: 84, h: 44, t: 'C · R=1', k: 'green', tip: 'Kürzlich benutzt.' },
    { id: 'f3', x: 218, y: 278, w: 84, h: 44, t: 'D · R=0', k: 'red', tip: 'Unbenutzt seit dem letzten R-Reset.' },
    { id: 'f4', x: 114, y: 218, w: 84, h: 44, t: 'E · R=1', k: 'green', tip: 'Kürzlich benutzt.' },
    { id: 'f5', x: 114, y: 98, w: 84, h: 44, t: 'F · R=1', k: 'green', tip: 'Kürzlich benutzt.' },
    { id: 'ptr', x: 210, y: 158, w: 100, h: 44, t: 'Zeiger', k: 'accent', tip: 'Zeigt auf den ältesten Rahmen. Bei Page Fault: R prüfen, ggf. weiter.' }
  ],
  lines: [{ d: 'M260,60 A120,120 0 1,1 259.9,60', c: 'dash' }, { d: 'M260,158 L260,86', a: 'e', c: 'ind' }],
  texts: [{ x: 260, y: 350, t: 'R = 1 → R := 0, weiter · R = 0 → ersetzen · Fehler für G: A verschont, B ersetzt', c: 'sm' }]
});
addG('t2-ersetz', 'g_clock');

G('g_vmset', { w: 520, h: 360, title: 'Hyper-V: Einstellungen der VM', hint: 'Links die Kategorie, rechts der Wert aus A16/A17.',
  nodes: [
    { id: 'win', x: 10, y: 10, w: 500, h: 340, t: 'Einstellungen für WinKLServ25', k: 'group', tip: 'Rechtsklick auf die VM → Einstellungen… (vorher herunterfahren!).' },
    { id: 'm0', x: 24, y: 40, w: 200, h: 34, t: 'Hardware hinzufügen', k: 'soft', tip: 'Weitere Controller, Netzwerkkarten.' },
    { id: 'm1', x: 24, y: 80, w: 200, h: 34, t: 'Firmware', tip: 'Gen 2: Startreihenfolge, Secure Boot.' },
    { id: 'm2', x: 24, y: 120, w: 200, h: 34, t: 'Arbeitsspeicher', k: 'accent', tip: 'Startspeicher und dynamischer Arbeitsspeicher.' },
    { id: 'm3', x: 24, y: 160, w: 200, h: 34, t: 'Prozessor', k: 'accent', tip: 'Anzahl virtueller Prozessoren – nur im Status Aus.' },
    { id: 'm4', x: 24, y: 200, w: 200, h: 34, t: 'SCSI-Controller', tip: 'Festplatten und DVD-Laufwerk.' },
    { id: 'm5', x: 24, y: 240, w: 200, h: 34, t: 'Netzwerkkarte', tip: 'Virtueller Switch.' },
    { id: 'm6', x: 24, y: 280, w: 200, h: 34, t: 'Prüfpunkte', k: 'soft', tip: 'Snapshots der VM.' },
    { id: 'v1', x: 250, y: 80, w: 250, h: 34, t: 'DVD zuerst starten', k: 'label', ans: 'Startreihenfolge (DVD nach oben)', tip: 'Für die Installation von ISO.' },
    { id: 'v2', x: 250, y: 120, w: 250, h: 34, t: '8192 MB · dynamisch aus', k: 'label', ans: '8192 MB, dynamisch aus', tip: 'Statisch 8 GB (A16).' },
    { id: 'v3', x: 250, y: 160, w: 250, h: 34, t: '4 virtuelle Prozessoren', k: 'label', ans: '4 virtuelle Prozessoren', tip: 'A16.' },
    { id: 'v4', x: 250, y: 200, w: 250, h: 34, t: '2 × neue .vhdx, gleich groß', k: 'label', ans: 'Festplatte hinzufügen (.vhdx)', tip: 'Für das RAID-1 (A17).' },
    { id: 'v5', x: 250, y: 240, w: 250, h: 34, t: 'Default Switch', k: 'label', ans: 'Default Switch', tip: 'NAT mit DHCP.' }
  ],
  lines: [{ d: 'M224,97 L248,97', a: 'e' }, { d: 'M224,137 L248,137', a: 'e' }, { d: 'M224,177 L248,177', a: 'e' }, { d: 'M224,217 L248,217', a: 'e' }, { d: 'M224,257 L248,257', a: 'e' }],
  texts: [{ x: 365, y: 300, t: 'CPU-Anzahl nur bei', c: 'sm' }, { x: 365, y: 316, t: 'ausgeschalteter VM änderbar', c: 'sm' }]
});
addG('t3-vmres', 'g_vmset');
X({ id: 's_vmset', type: 'slots', st: 't3-vmres', g: 'g_vmset', title: 'VM-Einstellungen für A16/A17', prompt: 'Welcher Wert gehört in welche Kategorie?', extra: ['Dynamischer Arbeitsspeicher an'] });
