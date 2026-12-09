/* =====================================================================
   40-sims.js · Rechenaufgaben-Generatoren (GEN) und Mini-Simulatoren
   ===================================================================== */
const UNITS = ['Byte', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];
const PCOL = ['#3a4cf0', '#e08a1e', '#179a5c', '#d4452f', '#7a3cf0', '#0f8b8d', '#b4367a', '#5b6172'];

function pow2Human(n) { const u = Math.min(6, Math.floor(n / 10)); return { v: 2 ** (n - 10 * u), u: UNITS[u], k: u }; }
function bigDe(n) { try { return (2n ** BigInt(n)).toLocaleString('de-DE'); } catch (e) { return String(2 ** n); } }

/* ---------- Generatoren ---------- */
GEN.adressraum = () => {
  const n = pick([16, 20, 24, 30, 32, 33, 34, 36, 40, 44, 48, 52, 64]);
  const best = pow2Human(n);
  return {
    q: 'Ein Prozessor hat **' + n + ' Adressleitungen**. Wie groß ist der adressierbare Adressraum (byteweise adressiert)?',
    fields: [{ l: 'Adressraum', units: UNITS, unitA: best.u, a: best.v, show: String(best.v),
      chk: (v, u) => { const k = UNITS.indexOf(u); const exp = 2 ** (n - 10 * k); return Math.abs(v - exp) <= Math.max(1e-9, exp * 1e-9); } }],
    sol: '<p>2^' + n + ' = 2^' + (n % 10) + ' · 2^' + (10 * best.k) + ' = <b>' + best.v + ' ' + best.u + '</b> (' + bigDe(n) + ' Byte). Trick: Exponent in Zehnerpaket + Rest zerlegen; 2^10 = KB, 2^20 = MB, 2^30 = GB, 2^40 = TB, 2^50 = PB, 2^60 = EB.</p>'.replace(/(\d)\^(\d+)/g, '$1<sup>$2</sup>')
  };
};
GEN.adressbits = () => {
  const [v, u] = pick([[1, 'MB'], [4, 'GB'], [16, 'GB'], [64, 'GB'], [256, 'TB'], [16, 'EB'], [512, 'MB'], [8, 'GB'], [2, 'TB'], [128, 'KB']]);
  const n = Math.log2(v) + 10 * UNITS.indexOf(u);
  return {
    q: 'Wie viele Adressleitungen braucht man mindestens, um **' + v + ' ' + u + '** byteweise zu adressieren?',
    fields: [{ l: 'Adressleitungen n', a: n, tol: 0, unit: 'Bit' }],
    sol: '<p>' + v + ' = 2<sup>' + Math.log2(v) + '</sup>, ' + u + ' = 2<sup>' + 10 * UNITS.indexOf(u) + '</sup> → n = ' + Math.log2(v) + ' + ' + 10 * UNITS.indexOf(u) + ' = <b>' + n + '</b>.</p>'
  };
};
GEN.verschnitt = () => {
  const f = pick([3, 10, 13, 37, 70, 100, 130, 250, 1024, 1500]), b = pick([4, 16, 64]);
  const n = Math.ceil(f / b), bel = n * b, v = bel - f;
  return {
    q: 'Eine Datei ist **' + f + ' KB** groß, die Zuordnungseinheit (Blockgröße) beträgt **' + b + ' KB**.',
    fields: [{ l: 'Anzahl belegter Blöcke', a: n, tol: 0 }, { l: 'Belegter Platz', a: bel, tol: 0, unit: 'KB' }, { l: 'Verschnitt (ungenutzt im letzten Block)', a: v, tol: 0, unit: 'KB' }],
    sol: '<p>Blöcke = ⌈' + f + ' / ' + b + '⌉ = ' + n + ' · belegt = ' + n + ' · ' + b + ' = ' + bel + ' KB · Verschnitt = ' + bel + ' − ' + f + ' = <b>' + v + ' KB</b> (' + fmtNum(v / bel * 100, 1) + ' % des belegten Platzes).</p>'
  };
};
GEN.paging = () => {
  const ps = pick([4096, 4096, 4096, 2048, 1024]);
  const frames = shuffle([1, 2, 3, 5, 6, 7, 9, 11, 12, 14]).slice(0, 6);
  const p = rnd(0, 5), d = rnd(1, ps - 1), va = p * ps + d, f = frames[p];
  const tbl = '<div class="tblwrap"><table class="t"><tr><th>Seite</th>' + frames.map((_, i) => '<th class="num">' + i + '</th>').join('') + '</tr><tr><td>Rahmen</td>' + frames.map(x => '<td class="num">' + x + '</td>').join('') + '</tr></table></div>';
  return {
    q: 'Seitengröße **' + ps + ' Byte**. Virtuelle Adresse **' + va + '**. Seitentabelle (alle Seiten im RAM):' + tbl,
    fields: [{ l: 'Seitennummer p', a: p, tol: 0 }, { l: 'Offset d', a: d, tol: 0 }, { l: 'Physikalische Adresse', a: f * ps + d, tol: 0 }],
    sol: '<p>p = ' + va + ' div ' + ps + ' = ' + p + ' · d = ' + va + ' − ' + p + '·' + ps + ' = ' + d + ' · Seite ' + p + ' → Rahmen ' + f + ' · physikalisch = ' + f + '·' + ps + ' + ' + d + ' = <b>' + (f * ps + d) + '</b>. Der Offset bleibt unverändert.</p>'
  };
};
GEN.durchlauf = () => {
  const names = ['A', 'B', 'C', 'D'].slice(0, rnd(3, 4));
  const d = names.map(() => rnd(2, 12));
  const mean = arr => { let t = 0, s = 0; arr.forEach(x => { t += x; s += t; }); return s / arr.length; };
  const fc = mean(d), sj = mean(d.slice().sort((a, b) => a - b));
  return {
    q: 'Jobs ' + names.map((n, i) => '**' + n + ' = ' + d[i] + '**').join(', ') + ' Zeiteinheiten, alle zum Zeitpunkt 0 da (Reihenfolge der Ankunft ' + names.join(' ') + '). Berechne die **mittlere Durchlaufzeit**.',
    fields: [{ l: 'FCFS', a: fc, tol: 0.01 }, { l: 'SJF', a: sj, tol: 0.01 }],
    sol: '<p>FCFS: Fertigzeitpunkte aufaddieren in Ankunftsreihenfolge → Mittel <b>' + fmtNum(fc) + '</b>. SJF: zuerst sortieren (' + d.slice().sort((a, b) => a - b).join(', ') + '), dann aufaddieren → Mittel <b>' + fmtNum(sj) + '</b>. Kürzere zuerst senkt die mittlere Durchlaufzeit.</p>'
  };
};
GEN.rr = () => {
  const s = pick([1, 1, 2]), q = pick([4, 9, 19, 20, 50]), n = pick([5, 10, 50, 100]);
  return {
    q: 'Round Robin: Kontextwechsel dauert **' + s + ' ms**, Quantum **' + q + ' ms**, **' + n + '** rechenbereite Prozesse.',
    fields: [{ l: 'Anteil verlorener CPU-Zeit durch Wechsel', a: s / (q + s) * 100, tol: 0.1, unit: '%' }, { l: 'Max. Wartezeit bis ein Prozess wieder dran ist (ohne Wechselzeit)', a: (n - 1) * q, tol: 0, unit: 'ms' }],
    sol: '<p>Overhead = Wechsel / (Quantum + Wechsel) = ' + s + ' / ' + (q + s) + ' = <b>' + fmtNum(s / (q + s) * 100, 1) + ' %</b>. Wartezeit bis zu (n − 1) · Quantum = ' + (n - 1) + ' · ' + q + ' = <b>' + (n - 1) * q + ' ms</b>. Dilemma: kleines Quantum → viel Overhead, großes Quantum → wird zu FCFS.</p>'
  };
};
GEN.raid = () => {
  const n = rnd(3, 6), c = pick([1, 2, 4, 10]);
  return {
    q: 'Es stehen **' + n + ' gleich große Platten à ' + c + ' TB** zur Verfügung. Nutzbare Kapazität?',
    fields: [{ l: 'RAID-0 (Stripeset) über alle ' + n, a: n * c, tol: 0, unit: 'TB' }, { l: 'RAID-1 (gespiegelt) aus 2 Platten', a: c, tol: 0, unit: 'TB' }, { l: 'RAID-5 über alle ' + n, a: (n - 1) * c, tol: 0, unit: 'TB' }],
    sol: '<p>RAID-0: Summe = ' + n * c + ' TB, keine Redundanz · RAID-1: eine Platte = ' + c + ' TB, eine darf ausfallen · RAID-5: (n − 1) Platten = ' + (n - 1) * c + ' TB, eine Platte für verteilte Parität, eine darf ausfallen.</p>'
  };
};
GEN.aging = () => {
  const bits = pick([6, 8]), ticks = rnd(4, 5), R = Array.from({ length: ticks }, () => rnd(0, 1));
  if (!R.includes(1)) R[0] = 1;
  let c = 0; const rows = R.map(r => { c = (c >> 1) | (r << (bits - 1)); return c; });
  return {
    q: 'Aging mit **' + bits + '-Bit-Zähler**, Start 0. Pro Takt: Zähler um 1 nach rechts schieben, R-Bit vorne einsetzen. R-Bits der Seite in den Takten 1–' + ticks + ': **' + R.join(', ') + '**. Welcher Zählerwert (dezimal) steht am Ende?',
    fields: [{ l: 'Zähler nach Takt ' + ticks, a: c, tol: 0 }],
    sol: '<p>' + rows.map((v, i) => 'Takt ' + (i + 1) + ' (R=' + R[i] + '): <code>' + v.toString(2).padStart(bits, '0') + '</code> = ' + v).join('<br>') + '</p>'
  };
};

/* ---------- Simulator-Übersicht ---------- */
const SIMS = [
  { id: 'zustand', t: 'Prozesszustände durchspielen', d: 'Ereignis lesen, Folgezustand antippen: bereit, laufend, blockiert … mit sofortiger Begründung. Typische Falle: blockiert → laufend.', ex: ['s_states', 's_trans'] },
  { id: 'adressraum', t: 'Adressraum-Rechner', d: '2^n Byte aus n Adressleitungen, mit Zehnerpaket-Trick und Rückwärtsrechnung.', ex: ['c_adressraum', 'c_adressbits'] },
  { id: 'verschnitt', t: 'Blockgröße & Verschnitt', d: '4 KB vs. 64 KB: Blöcke, belegter Platz, Verschnitt – Begründung für A17.', ex: ['c_verschnitt'] },
  { id: 'paging', t: 'Adressübersetzung (Paging)', d: 'Virtuelle Adresse → Seitennummer + Offset → Rahmen → physikalische Adresse, inkl. Page Fault.', ex: ['c_paging'] },
  { id: 'scheduling', t: 'Scheduling-Stepper', d: 'FCFS, SJF, SRTN, Round Robin Schritt für Schritt mit Gantt-Diagramm. Im Abfragemodus wählst du den nächsten Prozess selbst.', ex: ['c_durchlauf', 'c_rr'] },
  { id: 'clock', t: 'Clock-Seitenersetzung', d: 'Uhrzeiger, R-Bits, zweite Chance – Schritt für Schritt vor/zurück. Abfragemodus: Opferrahmen selbst bestimmen.', ex: [] },
  { id: 'aging', t: 'Aging-Zähler', d: 'R-Bits pro Takt setzen, Zähler schiebt nach rechts – wer hat den kleinsten Wert?', ex: ['c_aging'] },
  { id: 'memwall', grp: 'u', t: 'Memory Wall & Cache', d: 'CPU +60 %/Jahr vs. DRAM +9 %/Jahr über die Zeit – und wie Trefferquote und Latenzen die Wartezeit der CPU verändern.', ex: [] },
  { id: 'vnbus', grp: 'u', t: 'Von-Neumann-Flaschenhals', d: 'Befehle und Daten auf einem Bus nacheinander vs. Harvard mit zwei Bussen parallel – Takte zählen.', ex: [] },
  { id: 'race', grp: 'u', t: 'Race Condition', d: 'Du bist der Scheduler: zwei Threads erhöhen einen Zähler – mit und ohne Semaphor, plus 1000 Zufallsläufe.', ex: [] },
  { id: 'deadlock', grp: 'u', t: 'Deadlock', d: 'Zwei Prozesse, Drucker und Scanner: Zyklus erzeugen, dann je eine der vier Bedingungen ausschalten.', ex: [] },
  { id: 'prioinv', grp: 'u', t: 'Prioritätsinversion', d: 'H wartet auf L, M drängelt sich dazwischen – mit und ohne Priority Inheritance als Zeitleiste.', ex: [] },
  { id: 'quantum', grp: 'u', t: 'Round-Robin-Quantum', d: 'Overhead durch Kontextwechsel vs. Wartezeit: warum 20–50 ms der Kompromiss sind.', ex: [] },
  { id: 'io', grp: 'u', t: 'Polling, Interrupt, DMA', d: 'Wie viel CPU-Zeit kostet eine Übertragung mit welchem Verfahren?', ex: [] },
  { id: 'pagefault', grp: 'u', t: 'Seitenfehler & Thrashing', d: 'Warum schon 1 Seitenfehler pro Million Zugriffe den Rechner spürbar bremst.', ex: [] },
  { id: 'risc', grp: 'u', t: 'RISC vs. CISC', d: 'Ein Takt pro Befehl → niedrigerer Takt reicht → weniger Energie: warum ARM im Smartphone steckt.', ex: [] }
];
function simIntro(main, title, lead) {
  crumb(['Üben', '#/ueben'], ['Abläufe', '#/sim'], title);
  main.appendChild(h('p', { class: 'eyebrow' }, 'Interaktiver Ablauf'));
  main.appendChild(h('h1', null, title));
  if (lead) main.appendChild(h('p', { class: 'tag', html: fmt(lead) }));
}
function simExLinks(ids) {
  if (!ids || !ids.length) return null;
  return h('div', { class: 'row', style: { marginTop: '18px' } }, h('span', { class: 'muted small' }, 'Übungsaufgaben:'), ids.map(id => DATA.ex[id] && h('a', { class: 'btn sm', href: '#/ex/' + id }, DATA.ex[id].title)));
}

route(/^\/sim$/, main => {
  crumb(['Üben', '#/ueben'], 'Interaktive Abläufe');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Üben · Schritt für Schritt'));
  main.appendChild(h('h1', null, 'Interaktive Abläufe'));
  main.appendChild(h('p', { class: 'tag' }, 'Selbst rechnen lassen, Schritt für Schritt nachvollziehen, dann im Abfragemodus selbst entscheiden.'));
  const card = sm => h('a', { class: 'card link', href: '#/sim/' + sm.id }, h('h3', null, sm.t), h('p', { class: 'muted small', html: fmt(sm.d) }));
  main.appendChild(h('div', { class: 'sechead' }, 'Ursache → Wirkung: verstehen, um es erklären zu können'));
  main.appendChild(h('div', { class: 'simgrid' }, SIMS.filter(sm => sm.grp === 'u').map(card)));
  main.appendChild(h('div', { class: 'sechead' }, 'Rechnen und Algorithmen durchsteppen'));
  main.appendChild(h('div', { class: 'simgrid' }, SIMS.filter(sm => sm.grp !== 'u').map(card)));
});

/* ---------- Adressraum ---------- */
route(/^\/sim\/adressraum$/, main => {
  simIntro(main, 'Adressraum-Rechner', 'Mit n Adressleitungen bildet man 2^n Adressen, jede zeigt auf ein Byte → **Adressraum = 2^n Byte**.');
  const inp = h('input', { type: 'number', min: 1, max: 64, value: 32 });
  const rng = h('input', { type: 'range', min: 1, max: 64, value: 32, style: { width: '100%' } });
  const out = h('div');
  function upd(n) {
    n = Math.max(1, Math.min(64, +n || 1)); inp.value = n; rng.value = n;
    const b = pow2Human(n);
    out.innerHTML = '<div class="big">' + b.v + ' ' + b.u + '</div><p class="muted mono small">= ' + bigDe(n) + ' Byte</p>' +
      '<div class="beispiel"><div class="lbl">Zehnerpaket-Trick</div>' + fmt('2^' + n + ' = 2^' + (n % 10) + ' · 2^' + 10 * b.k + ' → ' + (2 ** (n % 10)) + ' · ' + (b.k ? UNITS[b.k] : 'Byte') + (n >= 70 ? '' : '')) + '</div>';
  }
  inp.addEventListener('input', () => upd(inp.value)); rng.addEventListener('input', () => upd(rng.value));
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } }, h('div', { class: 'ctrl' }, h('label', null, 'Adressleitungen n', inp)), rng, out));
  upd(32);
  const known = [[20, '8086/8088, IBM-PC'], [32, 'i386, 32-Bit-Windows'], [36, 'PAE (nur Übung)'], [48, 'heutige x64-CPUs, praktisch (PML4: 4 · 9 + 12)'], [64, 'theoretisch']];
  main.appendChild(h('div', { class: 'tblwrap' }, h('table', { class: 't' }, h('tr', null, h('th', null, 'Bits'), h('th', null, 'Adressraum'), h('th', null, 'wo?')),
    known.map(([n, w]) => { const b = pow2Human(n); const tr = h('tr', null, h('td', { class: 'num' }, n), h('td', null, b.v + ' ' + b.u), h('td', null, w)); tr.style.cursor = 'pointer'; tr.addEventListener('click', () => upd(n)); return tr; }))));
  // Rückwärts
  const v = h('input', { type: 'number', min: 1, value: 16 }), u = h('select', null, UNITS.map((x, i) => h('option', { value: i, selected: i === 3 }, x))), r = h('div', { class: 'evt' });
  const back = () => { const val = +v.value, k = +u.value; const n = Math.log2(val) + 10 * k; r.innerHTML = Number.isInteger(n) ? fmt('n = log2(' + val + ') + 10 · ' + k + ' = **' + n + ' Adressleitungen**') : fmt('Keine Zweierpotenz – aufrunden: **' + Math.ceil(n) + ' Adressleitungen**'); };
  v.addEventListener('input', back); u.addEventListener('change', back);
  main.appendChild(h('h3', null, 'Rückwärts: Wie viele Leitungen für …?'));
  main.appendChild(h('div', { class: 'ctrl' }, h('label', null, 'Größe', v), h('label', null, 'Einheit', u)));
  main.appendChild(r); back();
  main.appendChild(simExLinks(['c_adressraum', 'c_adressbits']));
});

/* ---------- Verschnitt ---------- */
route(/^\/sim\/verschnitt$/, main => {
  simIntro(main, 'Blockgröße & Verschnitt', 'Jede Datei belegt ganze Blöcke. Belegter Platz = aufgerundet auf ganze Blöcke; der ungenutzte Rest im letzten Block ist der **Verschnitt**.');
  const fs = h('input', { type: 'number', min: 1, value: 1024 }), unit = h('select', null, h('option', { value: 1 }, 'KB'), h('option', { value: 1024 }, 'MB'));
  const out = h('div');
  function upd() {
    const f = Math.max(1, +fs.value * +unit.value);
    const rows = [4, 8, 16, 32, 64].map(b => { const n = Math.ceil(f / b), bel = n * b, v = bel - f; return { b, n, bel, v, p: v / bel * 100 }; });
    out.innerHTML = '<div class="tblwrap"><table class="t"><tr><th>Blockgröße</th><th class="num">Blöcke</th><th class="num">belegt</th><th class="num">Verschnitt</th><th class="num">Anteil</th></tr>' +
      rows.map(r => '<tr' + (r.b === 64 && f >= 512 || r.b === 4 && f < 64 ? ' class="hl"' : '') + '><td>' + r.b + ' KB</td><td class="num">' + r.n.toLocaleString('de-DE') + '</td><td class="num">' + r.bel.toLocaleString('de-DE') + ' KB</td><td class="num">' + r.v + ' KB</td><td class="num">' + fmtNum(r.p, 1) + ' %</td></tr>').join('') + '</table></div>' +
      '<div class="safe"><div class="safe-head">Klausur-Safe · Begründung</div><div class="safe-body">' + (f >= 512 ?
        ul(['Große Dateien (' + f + ' KB) → **große Blöcke** (z. B. 64 KB): ' + Math.ceil(f / 64) + ' statt ' + Math.ceil(f / 4) + ' Blöcke pro Datei.', 'Weniger Verwaltungsaufwand in der MFT, weniger Fragmentierung, schnelleres sequenzielles Lesen/Schreiben.', 'Verschnitt höchstens 64 KB – bei ' + f + ' KB nur ' + fmtNum(rows[4].p, 1) + ' %, vernachlässigbar.', 'Zusatz: bei Schattenkopien Cluster ≥ 16 KB empfohlen.'])
        : ul(['Kleine Dateien → **kleine Blöcke** (4 KB): wenig Verschnitt, hohe Speicherausnutzung.', 'Unter 4 KB sinnlos, weil die physische Sektorgröße 4 KB ist.'])) + '</div></div>';
  }
  fs.addEventListener('input', upd); unit.addEventListener('change', upd);
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } }, h('div', { class: 'ctrl' }, h('label', null, 'Dateigröße', fs), h('label', null, 'Einheit', unit), h('button', { class: 'btn sm', type: 'button', onclick: () => { fs.value = 10; unit.value = 1; upd(); } }, '10 KB'), h('button', { class: 'btn sm', type: 'button', onclick: () => { fs.value = 1; unit.value = 1024; upd(); } }, '1 MB (A17)')), out));
  upd();
  main.appendChild(h('p', { class: 'muted small', html: fmt('Nachweis in der VM: `fsutil fsinfo ntfsinfo F:` → **Bytes pro Cluster: 65536** (= 64 KB).') }));
  main.appendChild(simExLinks(['c_verschnitt']));
});

/* ---------- Paging ---------- */
route(/^\/sim\/paging$/, main => {
  simIntro(main, 'Adressübersetzung', 'Virtuelle Adresse = **Seitennummer p + Offset d**. Die MMU ersetzt p über die Seitentabelle durch die Rahmennummer f, d bleibt → physikalisch = f · Seitengröße + d.');
  const ps = h('select', null, [1024, 2048, 4096].map(v => h('option', { value: v, selected: v === 4096 }, v + ' Byte')));
  const va = h('input', { type: 'text', value: '8200', style: { width: '130px' } });
  const pt = [6, 3, null, 7, 1, null, 4, 0].map((f, i) => ({ i, f }));
  pt[2].f = 6; pt[0].f = 2;
  const tbl = h('div', { class: 'tblwrap' });
  const out = h('div');
  function paintTbl() {
    tbl.innerHTML = '';
    const tr1 = h('tr', null, h('th', null, 'Seite')), tr2 = h('tr', null, h('th', null, 'Rahmen')), tr3 = h('tr', null, h('th', null, 'Present'));
    pt.forEach(e => {
      tr1.appendChild(h('th', { class: 'num' }, e.i));
      const inp = h('input', { type: 'text', value: e.f == null ? '' : e.f, style: { width: '42px', fontFamily: 'var(--mono)' }, 'aria-label': 'Rahmen für Seite ' + e.i });
      inp.addEventListener('input', () => { const v = inp.value.trim(); e.f = v === '' ? null : +v; tr3.children[e.i + 1].textContent = e.f == null ? '0' : '1'; upd(); });
      tr2.appendChild(h('td', null, inp)); tr3.appendChild(h('td', { class: 'num' }, e.f == null ? '0' : '1'));
    });
    tbl.appendChild(h('table', { class: 't' }, tr1, tr2, tr3));
  }
  function upd() {
    const P = +ps.value, bits = Math.log2(P);
    let v = va.value.trim().toLowerCase(); v = v.startsWith('0x') ? parseInt(v, 16) : parseInt(v, 10);
    if (!(v >= 0)) { out.innerHTML = '<div class="warn">Bitte eine Adresse eingeben (dezimal oder 0x…).</div>'; return; }
    const p = Math.floor(v / P), d = v % P;
    const bin = v.toString(2).padStart(Math.max(16, bits + 3), '0');
    const cut = bin.length - bits;
    let html = '<div class="evt"><span class="bits"><span class="p">' + bin.slice(0, cut) + '</span>|<span class="d">' + bin.slice(cut) + '</span></span> · obere Bits = p, untere ' + bits + ' Bit = d</div>';
    html += '<ol><li>' + fmt('p = ' + v + ' div ' + P + ' = **' + p + '**, d = ' + v + ' − ' + p + ' · ' + P + ' = **' + d + '**') + '</li>';
    const e = pt[p];
    if (!e) html += '<li>' + fmt('Seite ' + p + ' liegt außerhalb der Tabelle → Schutzverletzung (Speicherzugriffsfehler).') + '</li></ol>';
    else if (e.f == null) html += '<li>' + fmt('Seite ' + p + ' hat **Present-Bit 0** → MMU löst **Page Fault** aus (Trap), das BS lädt die Seite aus der Auslagerungsdatei, aktualisiert die Tabelle und wiederholt den Befehl.') + '</li></ol>';
    else html += '<li>' + fmt('Seitentabelle: Seite ' + p + ' → Rahmen **f = ' + e.f + '** (TLB-Hit wäre schneller)') + '</li><li>' + fmt('physikalisch = ' + e.f + ' · ' + P + ' + ' + d + ' = **' + (e.f * P + d) + '**') + '</li></ol>';
    out.innerHTML = html;
  }
  ps.addEventListener('change', upd); va.addEventListener('input', upd);
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } }, h('div', { class: 'ctrl' }, h('label', null, 'Seitengröße', ps), h('label', null, 'Virtuelle Adresse', va)),
    h('h4', null, 'Seitentabelle (Feld leeren = ausgelagert)'), tbl, out));
  paintTbl(); upd();
  main.appendChild(simExLinks(['c_paging']));
});

/* ---------- Scheduling ---------- */
function scheduleSim(procs, algo, quantum) {
  const P = procs.map((p, i) => ({ n: p.n, a: +p.a, d: +p.d, rem: +p.d, i, fin: null, c: PCOL[i % PCOL.length] }));
  const slots = []; let ready = [], cur = null, used = 0, t = 0;
  const total = P.reduce((s, p) => s + p.d, 0) + Math.max(0, ...P.map(p => p.a)) + 1;
  while (P.some(p => p.fin == null) && t < total + 5) {
    const ev = [];
    P.filter(p => p.a === t).forEach(p => { ready.push(p); ev.push(p.n + ' kommt an'); });
    let dispatched = false, reason = '';
    if (cur) {
      if (algo === 'RR' && used >= quantum && ready.length) { ev.push('Quantum von ' + cur.n + ' abgelaufen → ' + cur.n + ' stellt sich hinten an'); ready.push(cur); cur = null; }
      else if (algo === 'RR' && used >= quantum) { used = 0; }
      else if (algo === 'SRTN') {
        const better = ready.filter(p => p.rem < cur.rem).sort((a, b) => a.rem - b.rem)[0];
        if (better) { ev.push(better.n + ' (Rest ' + better.rem + ') ist kürzer als ' + cur.n + ' (Rest ' + cur.rem + ') → ' + cur.n + ' wird verdrängt'); ready.push(cur); cur = null; }
      }
    }
    const options = cur ? null : ready.slice();
    if (!cur && ready.length) {
      let nx;
      if (algo === 'SJF') { nx = ready.slice().sort((a, b) => a.d - b.d || ready.indexOf(a) - ready.indexOf(b))[0]; reason = 'kürzeste Laufzeit (' + nx.d + ')'; }
      else if (algo === 'SRTN') { nx = ready.slice().sort((a, b) => a.rem - b.rem || ready.indexOf(a) - ready.indexOf(b))[0]; reason = 'kürzeste Restlaufzeit (' + nx.rem + ')'; }
      else { nx = ready[0]; reason = algo === 'RR' ? 'steht vorn in der Warteschlange, bekommt Quantum ' + quantum : 'kam zuerst (vorn in der Warteschlange)'; }
      ready = ready.filter(p => p !== nx); cur = nx; used = 0; dispatched = true;
      ev.push('Scheduler wählt ' + nx.n + ': ' + reason);
    }
    const slot = { t, run: cur ? cur.n : null, c: cur ? cur.c : null, ready: ready.map(p => p.n), ev, decide: dispatched && options.length > 1, options: dispatched ? options.map(p => p.n) : null, ans: cur && cur.n };
    if (cur) { cur.rem--; used++; if (cur.rem === 0) { cur.fin = t + 1; ev.push(cur.n + ' ist fertig (t = ' + (t + 1) + ')'); cur = null; } }
    if (!slot.run) ev.push('Leerlauf – kein Prozess bereit');
    slots.push(slot); t++;
  }
  let disp = 0, sw = 0;
  slots.forEach((s, i) => { if (s.run && (i === 0 || slots[i - 1].run !== s.run || s.ev.some(e => e.startsWith('Scheduler wählt')))) disp++; if (i > 0 && s.run && slots[i - 1].run && slots[i - 1].run !== s.run) sw++; });
  return { P, slots, disp, sw };
}
const SCHED_PRESETS = [
  { n: 'Folie 173: A=10, B=5, C=5, D=5', algo: 'FCFS', q: 2, p: [['A', 0, 10], ['B', 0, 5], ['C', 0, 5], ['D', 0, 5]] },
  { n: 'Folie 173 mit SJF', algo: 'SJF', q: 2, p: [['A', 0, 10], ['B', 0, 5], ['C', 0, 5], ['D', 0, 5]] },
  { n: 'SRTN: P1 (0/8), P2 (2/3)', algo: 'SRTN', q: 2, p: [['P1', 0, 8], ['P2', 2, 3]] },
  { n: 'Round Robin: A=5, B=3, C=1, q=2', algo: 'RR', q: 2, p: [['A', 0, 5], ['B', 0, 3], ['C', 0, 1]] },
  { n: 'RR schlechter als FCFS: 3 × 10, q=1', algo: 'RR', q: 1, p: [['A', 0, 10], ['B', 0, 10], ['C', 0, 10]] },
  { n: 'Gemischt mit Ankünften', algo: 'RR', q: 3, p: [['A', 0, 6], ['B', 1, 4], ['C', 3, 2], ['D', 5, 5]] }
];
route(/^\/sim\/scheduling$/, main => {
  simIntro(main, 'Scheduling-Stepper', 'Zeitschritt für Zeitschritt: Wer läuft, wer wartet in der Bereit-Warteschlange, wann wird umgeschaltet?');
  let procs = SCHED_PRESETS[0].p.map(([n, a, d]) => ({ n, a, d })), algo = 'FCFS', q = 2, sim, pos = 0, quiz = false;
  const algoSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Verfahren' });
  ['FCFS', 'SJF', 'SRTN', 'RR'].forEach(a => algoSeg.appendChild(h('button', { type: 'button', 'data-a': a, onclick: () => { algo = a; rebuild(); } }, a === 'RR' ? 'Round Robin' : a)));
  const qIn = h('input', { type: 'number', min: 1, max: 10, value: 2 }); qIn.addEventListener('input', () => { q = Math.max(1, +qIn.value || 1); rebuild(); });
  const preset = h('select', null, h('option', { value: '' }, 'Beispiel laden …'), SCHED_PRESETS.map((p, i) => h('option', { value: i }, p.n)));
  preset.addEventListener('change', () => { const p = SCHED_PRESETS[preset.value]; if (!p) return; procs = p.p.map(([n, a, d]) => ({ n, a, d })); algo = p.algo; q = p.q; qIn.value = q; paintTable(); rebuild(); preset.value = ''; });
  const ptab = h('div', { class: 'tblwrap' });
  function paintTable() {
    ptab.innerHTML = '';
    const t = h('table', { class: 't' }, h('tr', null, h('th', null, 'Prozess'), h('th', null, 'Ankunft'), h('th', null, 'Dauer'), h('th', null, '')));
    procs.forEach((p, i) => {
      const mk = (k, w) => { const inp = h('input', { type: k === 'n' ? 'text' : 'number', min: k === 'd' ? 1 : 0, value: p[k], style: { width: w, fontFamily: 'var(--mono)' } }); inp.addEventListener('input', () => { p[k] = k === 'n' ? inp.value.slice(0, 3) || '?' : Math.max(k === 'd' ? 1 : 0, Math.min(40, +inp.value || 0)); rebuild(); }); return inp; };
      t.appendChild(h('tr', null, h('td', null, mk('n', '56px')), h('td', null, mk('a', '64px')), h('td', null, mk('d', '64px')), h('td', null, h('button', { type: 'button', class: 'btn sm ghost', 'aria-label': 'entfernen', onclick: () => { if (procs.length > 1) { procs.splice(i, 1); paintTable(); rebuild(); } } }, '✕'))));
    });
    ptab.appendChild(t);
    ptab.appendChild(h('button', { type: 'button', class: 'btn sm', onclick: () => { if (procs.length < 8) { procs.push({ n: String.fromCharCode(65 + procs.length), a: 0, d: 3 }); paintTable(); rebuild(); } } }, '+ Prozess'));
  }
  const gantt = h('div', { class: 'gantt', 'aria-label': 'Gantt-Diagramm' });
  const status = h('div'); const evt = h('div', { class: 'evt', 'aria-live': 'polite' }); const ask = h('div'); const res = h('div');
  const bFirst = h('button', { type: 'button', class: 'btn sm', 'aria-label': 'Anfang' }, '⏮'), bPrev = h('button', { type: 'button', class: 'btn sm' }, '◀ zurück'), bNext = h('button', { type: 'button', class: 'btn sm primary' }, 'weiter ▶'), bLast = h('button', { type: 'button', class: 'btn sm', 'aria-label': 'Ende' }, '⏭');
  const quizSeg = h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { quiz = false; pos = 0; paint(); } }, 'Zeigen'), h('button', { type: 'button', onclick: () => { quiz = true; pos = 0; paint(); } }, 'Abfragemodus'));
  bFirst.onclick = () => { pos = 0; paint(); }; bPrev.onclick = () => { pos = Math.max(0, pos - 1); paint(); };
  bNext.onclick = () => { if (pos < sim.slots.length) { pos++; paint(); } }; bLast.onclick = () => { pos = sim.slots.length; paint(); };
  function rebuild() { $$('button', algoSeg).forEach(b => b.classList.toggle('on', b.dataset.a === algo)); qIn.parentElement.style.display = algo === 'RR' ? '' : 'none'; sim = scheduleSim(procs, algo, q); pos = 0; paint(); }
  function paint() {
    $$('button', quizSeg).forEach((b, i) => b.classList.toggle('on', i === (quiz ? 1 : 0)));
    const S = sim.slots, colOf = n => (sim.P.find(p => p.n === n) || {}).c;
    gantt.innerHTML = '';
    S.forEach((sl, i) => {
      const shown = i < pos;
      const d = h('div', { class: 'sl' + (shown ? (sl.run ? '' : ' idle') : ' future') + (i === pos - 1 ? ' now' : ''), style: shown && sl.run ? { background: sl.c } : null }, shown ? (sl.run || '–') : '', h('small', null, i));
      if (i === S.length - 1) d.appendChild(h('small', { class: 'e' }, S.length));
      gantt.appendChild(d);
    });
    const last = S[pos - 1];
    status.innerHTML = '';
    status.appendChild(h('div', { class: 'row small' }, h('b', null, 't = ' + pos), h('span', { class: 'muted' }, 'Läuft:'), last && last.run && pos < S.length + 1 ? h('span', { class: 'pchip', style: { background: colOf(last.run) } }, last.run) : h('span', { class: 'muted' }, '–'),
      h('span', { class: 'muted' }, ' Bereit-WS:'), h('span', { class: 'queue' }, last ? last.ready.map(n => h('span', { class: 'pchip', style: { background: colOf(n) } }, n)) : h('span', { class: 'muted' }, '–'))));
    evt.innerHTML = last ? last.ev.map(e => '• ' + esc(e)).join('<br>') : 'Start: Drücke „weiter“. ' + (quiz ? 'Im Abfragemodus musst du bei jeder Scheduler-Entscheidung selbst wählen.' : '');
    ask.innerHTML = '';
    const next = S[pos];
    const needAsk = quiz && next && next.options && next.options.length > 1;
    bNext.disabled = pos >= S.length || needAsk; bLast.disabled = quiz; bPrev.disabled = pos === 0; bFirst.disabled = pos === 0;
    if (needAsk) {
      const opts = sim.P.filter(p => next.options.includes(p.n) || (S[pos - 1] && S[pos - 1].run === p.n && p.fin !== pos));
      ask.appendChild(h('div', { class: 'fb info' }, h('h4', null, 'Wer bekommt ab t = ' + pos + ' die CPU? (' + (algo === 'RR' ? 'Round Robin, q = ' + q : algo) + ')'),
        h('div', { class: 'queue' }, opts.map(p => h('button', { type: 'button', class: 'pchip', style: { background: p.c }, onclick: e => {
          if (p.n === next.ans) { pos++; paint(); } else { e.currentTarget.classList.add('shake'); toast(p.n + ' ist es nicht – denk an die Regel von ' + algo + '.'); }
        } }, p.n)))));
    }
    res.innerHTML = '';
    if (pos >= S.length) {
      const rows = sim.P.map(p => ({ p, ta: p.fin - p.a, w: p.fin - p.a - p.d }));
      const m = rows.reduce((s, r) => s + r.ta, 0) / rows.length;
      res.appendChild(h('h3', null, 'Ergebnis'));
      res.appendChild(h('div', { class: 'tblwrap', html: '<table class="t"><tr><th>Prozess</th><th class="num">Ankunft</th><th class="num">Dauer</th><th class="num">fertig bei</th><th class="num">Durchlaufzeit</th><th class="num">Wartezeit</th></tr>' +
        rows.map(r => '<tr><td>' + esc(r.p.n) + '</td><td class="num">' + r.p.a + '</td><td class="num">' + r.p.d + '</td><td class="num">' + r.p.fin + '</td><td class="num">' + r.ta + '</td><td class="num">' + r.w + '</td></tr>').join('') +
        '<tr class="hl"><td colspan="4">Mittelwert</td><td class="num">' + fmtNum(m) + '</td><td class="num">' + fmtNum(rows.reduce((s, r) => s + r.w, 0) / rows.length) + '</td></tr></table>' }));
      res.appendChild(h('p', { class: 'small muted', html: fmt('Zuteilungen (Dispatches): **' + sim.disp + '** · Wechsel zwischen verschiedenen Prozessen: **' + sim.sw + '**. Durchlaufzeit = fertig − Ankunft, Wartezeit = Durchlaufzeit − Dauer.') }));
    }
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } },
    h('div', { class: 'ctrl' }, algoSeg, h('label', null, 'Quantum', qIn), preset), ptab));
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, h('div', { class: 'row' }, quizSeg, h('span', { class: 'spacer' }), bFirst, bPrev, bNext, bLast), gantt, status, evt, ask, res));
  paintTable(); rebuild();
  main.appendChild(h('div', { class: 'ref' }, h('h4', null, 'Regeln kurz'), h('div', { html: ul([
    '**FCFS** (nicht unterbrechend): Ankunftsreihenfolge. Einfach, aber lange Jobs bremsen kurze (Konvoi-Effekt).',
    '**SJF** (nicht unterbrechend): kürzeste Laufzeit zuerst → minimale mittlere Durchlaufzeit, lange Jobs können verhungern.',
    '**SRTN** (unterbrechend): neuer Prozess mit kürzerer Restlaufzeit [[verdrängt]] den laufenden.',
    '**Round Robin**: festes Quantum reihum; fair, kein Verhungern, aber Overhead durch Kontextwechsel.']) })));
  main.appendChild(simExLinks(['c_durchlauf', 'c_rr']));
});

/* ---------- Clock ---------- */
function clockSim(N, init, ptr0, refs) {
  let fr = Array.from({ length: N }, (_, i) => init && init[i] ? { p: init[i].p, R: init[i].R } : { p: null, R: 0 });
  let ptr = ptr0 || 0;
  const steps = [{ fr: fr.map(f => ({ ...f })), ptr, ri: -1, kind: 'start', msg: 'Ausgangslage. Zeiger steht auf Rahmen ' + ptr + '.' }];
  let faults = 0, hits = 0;
  refs.forEach((r, ri) => {
    const at = fr.findIndex(f => f.p === r);
    if (at >= 0) { fr[at].R = 1; hits++; steps.push({ fr: fr.map(f => ({ ...f })), ptr, ri, kind: 'hit', hl: at, msg: r + ' ist im RAM (Treffer) → R-Bit von ' + r + ' := 1. Zeiger bleibt stehen.', faults, hits }); return; }
    faults++;
    const free = fr.findIndex(f => f.p === null);
    if (free >= 0) { fr[free] = { p: r, R: 1 }; ptr = (free + 1) % N; steps.push({ fr: fr.map(f => ({ ...f })), ptr, ri, kind: 'load', hl: free, msg: 'Seitenfehler: ' + r + ' fehlt, Rahmen ' + free + ' ist frei → ' + r + ' laden (R = 1), Zeiger weiter.', faults, hits }); return; }
    // Opfer vorab bestimmen (für Abfragemodus)
    let tp = ptr; const tmp = fr.map(f => f.R); while (tmp[tp] === 1) { tmp[tp] = 0; tp = (tp + 1) % N; }
    let first = true;
    while (fr[ptr].R === 1) {
      fr[ptr].R = 0;
      steps.push({ fr: fr.map(f => ({ ...f })), ptr: (ptr + 1) % N, ri, kind: 'sweep', hl: ptr, ask: first ? tp : null, msg: 'Seitenfehler für ' + r + '. Rahmen ' + ptr + ' (' + fr[ptr].p + ') hat R = 1 → zweite Chance: R := 0, Zeiger weiter.', faults, hits });
      first = false; ptr = (ptr + 1) % N;
    }
    const old = fr[ptr].p; fr[ptr] = { p: r, R: 1 };
    steps.push({ fr: fr.map(f => ({ ...f })), ptr: (ptr + 1) % N, ri, kind: 'replace', hl: ptr, ask: first ? tp : null, msg: (first ? 'Seitenfehler für ' + r + '. ' : '') + 'Rahmen ' + ptr + ' (' + old + ') hat R = 0 → ' + old + ' wird ersetzt durch ' + r + ' (R = 1), Zeiger weiter.', faults, hits });
    ptr = (ptr + 1) % N;
  });
  return { steps, faults, hits };
}
function fifoFaults(N, init, refs) {
  const q = (init || []).filter(f => f && f.p).map(f => f.p); let faults = 0;
  refs.forEach(r => { if (q.includes(r)) return; faults++; if (q.length >= N) q.shift(); q.push(r); });
  return faults;
}
const CLOCK_PRESETS = [
  { n: 'Guide-Beispiel: A1 B0 C1 D1, Zeiger auf A, Fehler für E', N: 4, init: [{ p: 'A', R: 1 }, { p: 'B', R: 0 }, { p: 'C', R: 1 }, { p: 'D', R: 1 }], ref: 'E' },
  { n: '3 Rahmen leer: A B C A D B E A B C D E', N: 3, init: null, ref: 'A B C A D B E A B C D E' },
  { n: '4 Rahmen leer: 1 2 3 4 1 2 5 1 2 3 4 5', N: 4, init: null, ref: '1 2 3 4 1 2 5 1 2 3 4 5' },
  { n: 'Alle R = 1: A1 B1 C1, Fehler für D', N: 3, init: [{ p: 'A', R: 1 }, { p: 'B', R: 1 }, { p: 'C', R: 1 }], ref: 'D A E' }
];
route(/^\/sim\/clock$/, main => {
  simIntro(main, 'Clock-Seitenersetzung', 'Ringförmige Liste mit Uhrzeiger. Beim Seitenfehler: **R = 0 → ersetzen**, **R = 1 → R := 0, Zeiger weiter** (zweite Chance). Die Reihenfolge der Liste ändert sich nie – nur der Zeiger wandert.');
  let cfg = CLOCK_PRESETS[0], sim, pos = 0, quiz = false, answered = {};
  const preset = h('select', null, CLOCK_PRESETS.map((p, i) => h('option', { value: i }, p.n)));
  const refIn = h('input', { type: 'text', value: cfg.ref, style: { width: '260px' } });
  const nIn = h('input', { type: 'number', min: 2, max: 6, value: cfg.N });
  preset.addEventListener('change', () => { cfg = CLOCK_PRESETS[preset.value]; refIn.value = cfg.ref; nIn.value = cfg.N; build(); });
  refIn.addEventListener('change', () => { cfg = { ...cfg, ref: refIn.value, init: cfg.init && cfg.init.length === +nIn.value ? cfg.init : null }; build(); });
  nIn.addEventListener('change', () => { cfg = { ...cfg, N: Math.max(2, Math.min(6, +nIn.value || 3)), init: null }; build(); });
  const refs = h('div', { class: 'refs' }), ring = h('div', { class: 'ring', style: { marginTop: '28px' } }), evt = h('div', { class: 'evt', 'aria-live': 'polite' }), ask = h('div'), stat = h('div', { class: 'small muted mono' });
  const bPrev = h('button', { type: 'button', class: 'btn sm' }, '◀ zurück'), bNext = h('button', { type: 'button', class: 'btn sm primary' }, 'weiter ▶'), bFirst = h('button', { type: 'button', class: 'btn sm' }, '⏮'), bLast = h('button', { type: 'button', class: 'btn sm' }, '⏭');
  const quizSeg = h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { quiz = false; pos = 0; paint(); } }, 'Zeigen'), h('button', { type: 'button', onclick: () => { quiz = true; pos = 0; answered = {}; paint(); } }, 'Abfragemodus'));
  bPrev.onclick = () => { pos = Math.max(0, pos - 1); paint(); }; bNext.onclick = () => { pos = Math.min(sim.steps.length - 1, pos + 1); paint(); };
  bFirst.onclick = () => { pos = 0; paint(); }; bLast.onclick = () => { pos = sim.steps.length - 1; paint(); };
  let refList = [];
  function build() { refList = refIn.value.trim().split(/[\s,;]+/).filter(Boolean).map(x => x.toUpperCase()); sim = clockSim(cfg.N, cfg.init, 0, refList); pos = 0; answered = {}; paint(); }
  function paint() {
    $$('button', quizSeg).forEach((b, i) => b.classList.toggle('on', i === (quiz ? 1 : 0)));
    const st = sim.steps[pos], next = sim.steps[pos + 1];
    refs.innerHTML = '';
    const doneUpTo = st.ri;
    refList.forEach((r, i) => {
      let cls = i === st.ri ? 'cur' : '';
      if (i <= doneUpTo) { const k = sim.steps.filter(s => s.ri === i).map(s => s.kind); cls += k.includes('hit') ? ' h' : ' f'; }
      refs.appendChild(h('span', { class: cls.trim() }, r));
    });
    ring.innerHTML = '';
    st.fr.forEach((f, i) => ring.appendChild(h('div', { class: 'frame' + (i === st.ptr ? ' ptr' : '') + (f.R === 0 && f.p ? ' r0' : '') + (st.hl === i ? (st.kind === 'hit' ? ' hit' : st.kind === 'sweep' ? '' : ' new') : '') },
      h('div', { class: 'fi' }, 'Rahmen ' + i), h('div', { class: 'pg' }, f.p == null ? '–' : f.p), h('div', { class: 'rb' }, 'R = ' + f.R))));
    evt.textContent = st.msg;
    stat.textContent = 'Schritt ' + pos + '/' + (sim.steps.length - 1) + ' · Seitenfehler bisher: ' + (st.faults || 0) + ' · Treffer: ' + (st.hits || 0) + ' · zum Vergleich FIFO gesamt: ' + fifoFaults(cfg.N, cfg.init, refList) + ' Fehler, Clock gesamt: ' + sim.faults;
    ask.innerHTML = '';
    const needAsk = quiz && next && next.ask != null && !answered[pos + 1];
    bNext.disabled = pos >= sim.steps.length - 1 || needAsk; bLast.disabled = quiz; bPrev.disabled = pos === 0; bFirst.disabled = pos === 0;
    if (needAsk) {
      const r = refList[next.ri];
      ask.appendChild(h('div', { class: 'fb info' }, h('h4', null, 'Seitenfehler für ' + r + ', alle Rahmen voll: Welcher Rahmen wird ersetzt?'),
        h('div', { class: 'ring' }, st.fr.map((f, i) => h('button', { type: 'button', class: 'frame' + (i === st.ptr ? ' ptr' : ''), onclick: e => {
          if (i === next.ask) { answered[pos + 1] = true; toast('Richtig – jetzt Schritt für Schritt ansehen.'); paint(); }
          else { e.currentTarget.classList.add('shake'); toast('Nein. Ab dem Zeiger: R = 1 bekommt eine zweite Chance.'); }
        } }, h('div', { class: 'fi' }, 'Rahmen ' + i), h('div', { class: 'pg' }, f.p), h('div', { class: 'rb' }, 'R = ' + f.R))))));
    }
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } }, h('div', { class: 'ctrl' }, h('label', null, 'Beispiel', preset), h('label', null, 'Rahmen', nIn), h('label', null, 'Referenzfolge', refIn))));
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, h('div', { class: 'row' }, quizSeg, h('span', { class: 'spacer' }), bFirst, bPrev, bNext, bLast), refs, ring, evt, ask, stat));
  build();
  main.appendChild(h('div', { class: 'ref' }, h('h4', null, 'Klausur-Safe'), h('div', { html: ul([
    '**FIFO** ersetzt die älteste Seite – auch wenn sie gerade benutzt wurde.',
    '**Second Chance**: älteste Seite; R = 1 → R := 0, ans Listenende hängen. Umhängen kostet.',
    '**Clock**: dasselbe mit Ring und Zeiger – die Liste muss **nicht umsortiert** werden, nur der Zeiger wandert → effizienter.',
    'Das BS [[setzt]] alle R-Bits periodisch (Timer-Interrupt) auf 0; R = 0 heißt „seit dem letzten Reset unbenutzt“.']) })));
});

/* ---------- Aging ---------- */
route(/^\/sim\/aging$/, main => {
  simIntro(main, 'Aging-Zähler', 'Pro Takt: Zähler um 1 Bit **nach rechts schieben**, R-Bit als **höchstwertiges Bit** einsetzen. Ersetzt wird die Seite mit dem **kleinsten Zähler**.');
  let bits = 6, T = 5;
  const R = { A: [1, 0, 0, 0, 1, 0, 0, 0], B: [1, 1, 1, 0, 0, 0, 0, 0], C: [0, 0, 1, 1, 1, 0, 0, 0], D: [1, 0, 1, 0, 0, 0, 0, 0] };
  const wrap = h('div', { class: 'tblwrap' });
  const bSel = h('select', null, h('option', { value: 6 }, '6 Bit'), h('option', { value: 8 }, '8 Bit')); bSel.addEventListener('change', () => { bits = +bSel.value; paint(); });
  const tIn = h('input', { type: 'number', min: 1, max: 8, value: T }); tIn.addEventListener('input', () => { T = Math.max(1, Math.min(8, +tIn.value || 1)); paint(); });
  const out = h('div', { class: 'evt' });
  function paint() {
    const cnt = {}; Object.keys(R).forEach(p => { let c = 0; cnt[p] = []; for (let t = 0; t < T; t++) { c = (c >> 1) | (R[p][t] << (bits - 1)); cnt[p].push(c); } });
    const fin = Object.keys(R).map(p => [p, cnt[p][T - 1]]); const min = Math.min(...fin.map(f => f[1]));
    const tbl = h('table', { class: 't agetbl nostack' });
    const hd = h('tr', null, h('th', null, 'Seite')); for (let t = 0; t < T; t++) hd.appendChild(h('th', null, 'Takt ' + (t + 1))); hd.appendChild(h('th', null, 'Zähler'));
    tbl.appendChild(hd);
    Object.keys(R).forEach(p => {
      const tr = h('tr', null, h('td', null, h('b', null, p)));
      for (let t = 0; t < T; t++) {
        const td = h('td', { class: 'tog' + (R[p][t] ? ' on' : ''), tabindex: 0, role: 'button', title: 'R-Bit umschalten' }, 'R=' + R[p][t], h('br'), h('span', { class: 'small muted', style: { fontWeight: 400 } }, cnt[p][t].toString(2).padStart(bits, '0')));
        const tog = () => { R[p][t] ^= 1; paint(); };
        td.addEventListener('click', tog); td.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
        tr.appendChild(td);
      }
      tr.appendChild(h('td', { class: 'num' + (cnt[p][T - 1] === min ? ' min' : '') }, cnt[p][T - 1]));
      tbl.appendChild(tr);
    });
    wrap.innerHTML = ''; wrap.appendChild(tbl);
    out.innerHTML = fmt('Kleinster Zähler: **' + fin.filter(f => f[1] === min).map(f => f[0]).join(', ') + '** (' + min + ') → wird beim nächsten Seitenfehler ersetzt. Alte Zugriffe verlieren pro Takt die Hälfte ihres Gewichts.');
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } }, h('div', { class: 'ctrl' }, h('label', null, 'Zählerbreite', bSel), h('label', null, 'Takte', tIn)), h('p', { class: 'small muted' }, 'Zellen antippen, um R-Bits zu setzen.'), wrap, out));
  paint();
  main.appendChild(h('div', { class: 'beispiel', html: '<div class="lbl">Guide-Beispiel (Folie 276)</div>' + fmt('Seite A, 6 Bit, R = 1, 0, 0, 0, 1 → 100000 (32) → 010000 (16) → 001000 (8) → 000100 (4) → 100010 (**34**).') }));
  main.appendChild(simExLinks(['c_aging']));
});

/* ---------- Prozesszustände durchspielen ---------- */
const ZST = { neu: 'neu', bereit: 'bereit', laufend: 'laufend', blockiert: 'blockiert', beendet: 'beendet' };
const ZEV = {
  'neu>bereit': ['Das BS hat P erzeugt, Speicher und Prozesstabelleneintrag (PCB) angelegt und P zugelassen.'],
  'bereit>laufend': ['Der Scheduler wählt P aus und teilt ihm die CPU zu.', 'Der laufende Prozess hat sich beendet; der Scheduler nimmt P als Nächsten.'],
  'laufend>bereit': ['Das Zeitquantum von P ist abgelaufen (Timer-Interrupt).', 'Ein höher priorisierter Prozess ist bereit geworden und verdrängt P.'],
  'laufend>blockiert': ['P liest eine Datei und muss auf die Festplatte warten.', 'P wartet auf eine Tastatureingabe.', 'P ruft `down()` auf einem Semaphor auf, dessen Wert 0 ist.'],
  'blockiert>bereit': ['Die Festplatte meldet per Interrupt: Die Daten sind da.', 'Der Benutzer hat die Eingabe gemacht.', 'Ein anderer Prozess ruft `up()` auf dem Semaphor auf.'],
  'laufend>beendet': ['P ruft `exit()` auf – das Programm ist fertig.']
};
const ZWHY = {
  'neu>bereit': 'Ein neuer Prozess wird nach dem Anlegen **bereit** – er wartet dann nur noch auf die CPU.',
  'bereit>laufend': 'Nur der **Scheduler** macht aus „bereit“ „laufend“, indem er die CPU zuteilt.',
  'laufend>bereit': 'P könnte weiterrechnen, hat aber die CPU verloren → **bereit**, nicht blockiert.',
  'laufend>blockiert': 'P wartet auf ein **Ereignis** (Gerät, Eingabe, Semaphor) – selbst mit freier CPU könnte er nicht weiter → **blockiert**.',
  'blockiert>bereit': 'Das Ereignis ist eingetreten → P wird **bereit**. Laufend wird er erst, wenn der Scheduler ihn auswählt – blockiert → laufend gibt es nicht.',
  'laufend>beendet': 'Mit `exit()` endet der Prozess; das BS gibt seine Ressourcen frei.'
};
function zSequence() {
  let st = 'neu', out = [], n = 0;
  const next = { neu: ['bereit'], bereit: ['laufend'], laufend: ['bereit', 'blockiert', 'blockiert'], blockiert: ['bereit'] };
  while (st !== 'beendet') {
    let to = pick(next[st]);
    if (st === 'laufend' && n > 9) to = 'beendet';
    const k = st + '>' + to; out.push({ from: st, to, k, ev: pick(ZEV[k]) }); st = to; n++;
  }
  return out;
}
route(/^\/sim\/zustand$/, main => {
  simIntro(main, 'Prozesszustände durchspielen', 'Ein Ereignis passiert – in welchen Zustand kommt Prozess **P**? Tippe den Folgezustand an. Jede Antwort wird sofort begründet.');
  let seq, i, ok, bad, log;
  const states = h('div', { class: 'zstates', role: 'group', 'aria-label': 'Folgezustand wählen' });
  const ev = h('div', { class: 'evt zevt', 'aria-live': 'polite' }), fb = h('div', { 'aria-live': 'polite' }), score = h('div', { class: 'small muted mono' }), logEl = h('ol', { class: 'zlog small' });
  const nextBtn = h('button', { type: 'button', class: 'btn primary', onclick: () => { i++; paint(); } }, 'Nächstes Ereignis →');
  const again = h('button', { type: 'button', class: 'btn', onclick: start }, '↻ Neuer Lebenslauf');
  function start() { seq = zSequence(); i = 0; ok = 0; bad = 0; log = []; paint(); }
  function paint(answered) {
    const step = seq[i], cur = step ? step.from : 'beendet';
    states.innerHTML = '';
    Object.keys(ZST).forEach(z => states.appendChild(h('button', { type: 'button', class: 'zst' + (z === cur ? ' cur' : '') + (answered && z === step.to ? ' ok' : '') + (answered && answered !== step.to && z === answered ? ' bad' : ''), disabled: !!answered || !step, onclick: () => choose(z) }, z === cur ? '● ' + ZST[z] : ZST[z])));
    score.textContent = 'Ereignis ' + Math.min(i + 1, seq.length) + ' / ' + seq.length + ' · richtig ' + ok + ' · falsch ' + bad;
    logEl.innerHTML = ''; log.forEach(l => logEl.appendChild(h('li', { class: l.ok ? '' : 'bad', html: fmt(l.t) })));
    if (!step) {
      ev.innerHTML = fmt('**P ist beendet.** ' + (bad ? bad + ' Fehler – schau dir die Begründungen unten an und spiel noch einen Lebenslauf.' : 'Alles richtig!'));
      fb.innerHTML = ''; nextBtn.classList.add('hidden'); return;
    }
    ev.innerHTML = '<span class="lbl">P ist gerade <b>' + step.from + '</b>. Ereignis:</span>' + fmt(step.ev);
    if (!answered) { fb.innerHTML = ''; nextBtn.classList.add('hidden'); }
  }
  function choose(z) {
    const step = seq[i], r = z === step.to;
    r ? ok++ : bad++;
    log.push({ ok: r, t: step.from + ' → **' + step.to + '**: ' + step.ev });
    fb.innerHTML = '';
    fb.appendChild(h('div', { class: 'fb ' + (r ? 'ok' : 'bad') }, h('h4', null, r ? '✓ Richtig: ' + step.to : '✗ Nicht ' + z + ', sondern ' + step.to), h('p', { html: fmt(ZWHY[step.k]) }),
      !r && z === 'laufend' && step.from === 'blockiert' ? h('p', { class: 'small', html: fmt('Typische Prüfungsfalle: Den Übergang **blockiert → laufend** gibt es nicht.') }) : null));
    paint(z); nextBtn.classList.remove('hidden');
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, score, ev, states, fb, h('div', { class: 'row', style: { marginTop: '12px' } }, nextBtn, again)));
  main.appendChild(h('details', { class: 'card', style: { marginTop: '12px' } }, h('summary', null, 'Bisheriger Lebenslauf von P'), logEl));
  main.appendChild(simExLinks(['s_states', 's_trans']));
  start();
});
