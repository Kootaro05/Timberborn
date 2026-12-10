/* =====================================================================
   46-ablaeufe.js · Interaktive Abläufe (nur Datenbanken):
   JOIN-Visualisierer und Transaktionen Schritt für Schritt
   ===================================================================== */

/* ---------- JOIN-Visualisierer ---------- */
const JV = {
  L: { n: 'KUNDE', attrs: ['KID', 'Name'], rows: [['1', 'Ada'], ['2', 'Ben'], ['3', 'Cem']] },
  R: { n: 'BESTELLUNG', attrs: ['BID', 'KID', 'Betrag'], rows: [['b1', '1', '30'], ['b2', '1', '12'], ['b3', '2', '55'], ['b4', '9', '8']] }
};
const JTYPES = [
  { k: 'inner', sym: '⋈', t: 'Natürlicher Verbund', sql: 'select * from KUNDE natural join BESTELLUNG;  -- bzw. inner join … on K.KID = B.KID', why: 'Nur Paare mit gleicher KID. Cem (keine Bestellung) und b4 (KID 9 ohne Kunde) fallen als „dangling tuples“ weg.' },
  { k: 'left', sym: '⟕', t: 'Linker äußerer Verbund', sql: 'select * from KUNDE K left join BESTELLUNG B on K.KID = B.KID;', why: 'Alle Kunden bleiben. Cem hat keinen Partner und bekommt NULL in den Bestellspalten.' },
  { k: 'right', sym: '⟖', t: 'Rechter äußerer Verbund', sql: 'select * from KUNDE K right join BESTELLUNG B on K.KID = B.KID;', why: 'Alle Bestellungen bleiben. b4 hat keinen Kunden (KID 9) und bekommt NULL beim Namen. Mit Fremdschlüssel könnte b4 gar nicht existieren.' },
  { k: 'full', sym: '⟗', t: 'Voller äußerer Verbund', sql: '-- MySQL kennt kein full join: left join … union … right join', why: 'Partnerlose Zeilen beider Seiten bleiben: Cem und b4, jeweils mit NULL aufgefüllt.' },
  { k: 'cross', sym: '×', t: 'Kartesisches Produkt', sql: 'select * from KUNDE, BESTELLUNG;', why: 'Jede Zeile mit jeder: 3 · 4 = 12 Zeilen. Gleichnamige Spalten müssen unterschieden werden (KUNDE.KID, BESTELLUNG.KID).' }
];
function joinCalc(k) {
  const L = JV.L.rows, R = JV.R.rows, out = [], lHit = new Set(), rHit = new Set();
  if (k === 'cross') { L.forEach(l => R.forEach(r => out.push([l[0], l[1], r[0], r[1], r[2]]))); return { attrs: ['KUNDE.KID', 'Name', 'BID', 'BESTELLUNG.KID', 'Betrag'], rows: out, lHit, rHit }; }
  L.forEach((l, i) => R.forEach((r, j) => { if (l[0] === r[1]) { out.push([l[0], l[1], r[0], r[2]]); lHit.add(i); rHit.add(j); } }));
  if (k === 'left' || k === 'full') L.forEach((l, i) => { if (!lHit.has(i)) out.push([l[0], l[1], null, null]); });
  if (k === 'right' || k === 'full') R.forEach((r, j) => { if (!rHit.has(j)) out.push([r[1], null, r[0], r[2]]); });
  return { attrs: ['KID', 'Name', 'BID', 'Betrag'], rows: out, lHit, rHit };
}
route(/^\/sim\/join$/, main => {
  simIntro(main, 'JOIN-Visualisierer', 'Wähle einen Verbund. **Schätze zuerst**, wie viele Zeilen herauskommen – dann siehst du, welche Zeilen einen Partner finden (grün) und wo **NULL** entsteht.');
  let cur = JTYPES[0], answered = false;
  const pick = choiceRow('Verbund', JTYPES.map(j => [j.k, j.sym + ' ' + j.t.split(' ')[0]]), cur.k, v => { cur = JTYPES.find(j => j.k === v); answered = false; paint(); });
  const src = h('div'), ask = h('div'), res = h('div');
  const tbl = (rel, hit, cap) => '<table class="t ra"><caption>' + cap + '</caption><tr>' + rel.attrs.map(a => '<th>' + a + '</th>').join('') + '</tr>' + rel.rows.map((r, i) => '<tr class="' + (hit ? (hit.has(i) ? 'jhit' : 'jmiss') : '') + '">' + r.map(v => '<td>' + esc(v) + '</td>').join('') + '</tr>').join('') + '</table>';
  function paint() {
    const r = joinCalc(cur.k);
    src.innerHTML = '<div class="ratabs">' + tbl(JV.L, answered && cur.k !== 'cross' ? r.lHit : null, 'KUNDE') + tbl(JV.R, answered && cur.k !== 'cross' ? r.rHit : null, 'BESTELLUNG') + '</div>';
    ask.innerHTML = ''; res.innerHTML = '';
    if (!answered) {
      const n = r.rows.length, opts = shuffle([...new Set([n, n + 1, Math.max(1, n - 1), cur.k === 'cross' ? 7 : 12])]).slice(0, 4);
      if (!opts.includes(n)) opts[0] = n;
      ask.appendChild(h('p', { html: fmt('Wie viele Zeilen hat **KUNDE ' + cur.sym + ' BESTELLUNG**?') }));
      ask.appendChild(h('div', { class: 'zstates' }, shuffle(opts).map(o => h('button', { type: 'button', class: 'zst', onclick: () => { answered = o === n ? 'ok' : 'bad'; paint(); } }, String(o)))));
      return;
    }
    const fmtV = v => v === null ? '<span class="nullv">NULL</span>' : esc(v);
    res.appendChild(h('div', { class: 'fb ' + (answered === 'ok' ? 'ok' : 'bad') }, h('h4', null, answered === 'ok' ? '✓ Richtig: ' + r.rows.length + ' Zeilen' : '✗ Es sind ' + r.rows.length + ' Zeilen'), h('p', { html: fmt(cur.why) })));
    res.appendChild(h('div', { class: 'tblwrap', html: '<table class="t ra"><caption>Ergebnis ' + cur.sym + '</caption><tr>' + r.attrs.map(a => '<th>' + a + '</th>').join('') + '</tr>' + r.rows.map(x => '<tr class="' + (x.includes(null) ? 'jnull' : '') + '">' + x.map(v => '<td>' + fmtV(v) + '</td>').join('') + '</tr>').join('') + '</table>' }));
    res.appendChild(h('pre', { class: 'code' }, cur.sql));
    res.appendChild(h('button', { type: 'button', class: 'btn', onclick: () => { answered = false; paint(); } }, '↻ Nochmal schätzen'));
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, pick, src, ask, res));
  main.appendChild(simExLinks(['bd_left', 'tf_join', 'bd_ra0501']));
  paint();
});

/* ---------- Transaktionen Schritt für Schritt ---------- */
const TAS = [
  { k: 'lost', t: 'Lost Update', start: { A: 100 }, steps: [
    ['T1', 'read(A) → 100', { 'T1.a': 100 }], ['T2', 'read(A) → 100', { 'T2.a': 100 }], ['T1', 'A := a + 50; write(A)', { A: 150 }], ['T1', 'commit', {}],
    ['T2', 'A := a − 30; write(A)', { A: 70 }], ['T2', 'commit', {}]],
    end: 'Endstand 70 statt 120: Die Änderung von T1 ist **verloren** – T2 hat mit dem alten Wert gerechnet und überschrieben.', fix: 'Sperren nach 2PL (oder serializable)',
    fixWhy: 'Mit einer Sperre auf A müsste T2 warten, bis T1 committet hat, und läse dann 150.' },
  { k: 'dirty', t: 'Dirty Read', start: { A: 100 }, steps: [
    ['T1', 'A := 200; write(A)', { A: 200 }], ['T2', 'read(A) → 200', { 'T2.a': 200 }], ['T2', 'B := a · 2; write(B); commit', { B: 400 }], ['T1', 'rollback', { A: 100 }]],
    end: 'T2 hat mit **200** gerechnet – einem Wert, der wegen des Rollbacks von T1 **nie gültig** war. B = 400 ist falsch und schon committet.', fix: 'read committed',
    fixWhy: 'Ab read committed liest man nur festgeschriebene Werte; T2 hätte 100 gelesen (oder gewartet).' },
  { k: 'nonrep', t: 'Nonrepeatable Read', start: { A: 100 }, steps: [
    ['T1', 'read(A) → 100', { 'T1.a': 100 }], ['T2', 'A := 80; write(A); commit', { A: 80 }], ['T1', 'read(A) → 80', { 'T1.a2': 80 }]],
    end: 'T1 liest dieselbe Zeile zweimal und bekommt **verschiedene Werte** – inkonsistentes Lesen.', fix: 'repeatable read',
    fixWhy: 'Repeatable read hält Lesesperren bis zum Ende von T1 (bzw. liefert denselben Schnappschuss) – T1 sieht zweimal 100.' },
  { k: 'phantom', t: 'Phantom', start: { 'Anzahl Rotweine': 3 }, steps: [
    ['T1', "select count(*) … where Farbe = 'Rot' → 3", { 'T1.n': 3 }], ['T2', "insert … Farbe = 'Rot'; commit", { 'Anzahl Rotweine': 4 }], ['T1', "select count(*) … where Farbe = 'Rot' → 4", { 'T1.n2': 4 }]],
    end: 'Für T1 taucht eine **neue Zeile** auf, die vorher nicht da war – ein Phantom. Bestehende Zeilen haben sich nicht geändert.', fix: 'serializable',
    fixWhy: 'Erst serializable verhindert auch Phantome (z. B. durch Sperren des Bereichs).' }
];
const TAFIX = ['read uncommitted', 'read committed', 'repeatable read', 'serializable', 'Sperren nach 2PL (oder serializable)'];
route(/^\/sim\/ta$/, main => {
  simIntro(main, 'Transaktionen Schritt für Schritt', 'Zwei Transaktionen laufen verschränkt. Steppe durch den Ablauf, beobachte die Werte – und bestimme dann **Problem** und **Gegenmittel**.');
  let sc = TAS[0], pos = 0, q1 = null, q2 = null;
  const pick = choiceRow('Ablauf', TAS.map((t, i) => [i, 'Ablauf ' + (i + 1)]), 0, v => { sc = TAS[+v]; pos = 0; q1 = q2 = null; paint(); });
  const box = h('div');
  function paint() {
    box.innerHTML = '';
    const vals = Object.assign({}, sc.start); sc.steps.slice(0, pos).forEach(st => Object.assign(vals, st[2]));
    const rows = sc.steps.map((st, i) => '<tr class="' + (i < pos ? 'done' : i === pos ? 'next' : 'fut') + '"><td class="num">' + (i + 1) + '</td><td>' + (st[0] === 'T1' ? esc(st[1]) : '') + '</td><td>' + (st[0] === 'T2' ? esc(st[1]) : '') + '</td></tr>').join('');
    box.appendChild(h('div', { class: 'tblwrap', html: '<table class="t tasched nostack"><tr><th class="num">#</th><th>T1</th><th>T2</th></tr>' + rows + '</table>' }));
    box.appendChild(h('div', { class: 'kpis' }, Object.entries(vals).map(([k, v]) => h('div', { class: 'kpi' }, h('b', null, String(v)), h('span', null, k.includes('.') ? 'lokal ' + k : 'in der DB: ' + k)))));
    box.appendChild(h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', disabled: pos === 0, onclick: () => { pos--; paint(); } }, '← zurück'), h('button', { type: 'button', class: 'btn primary', disabled: pos >= sc.steps.length, onclick: () => { pos++; paint(); } }, pos >= sc.steps.length ? 'Ablauf fertig' : 'Schritt ' + (pos + 1) + ' ausführen →')));
    if (pos < sc.steps.length) return;
    box.appendChild(h('p', { style: { marginTop: '14px' }, html: fmt('**1. Welches Problem ist aufgetreten?**') }));
    box.appendChild(h('div', { class: 'zstates' }, TAS.map(t => h('button', { type: 'button', class: 'zst' + (q1 ? (t.k === sc.k ? ' ok' : t.k === q1 ? ' bad' : '') : ''), disabled: !!q1, onclick: () => { q1 = t.k; paint(); } }, t.t))));
    if (!q1) return;
    box.appendChild(h('div', { class: 'fb ' + (q1 === sc.k ? 'ok' : 'bad') }, h('h4', null, q1 === sc.k ? '✓ ' + sc.t : '✗ Es ist ' + sc.t), h('p', { html: fmt(sc.end) })));
    box.appendChild(h('p', { style: { marginTop: '14px' }, html: fmt('**2. Was verhindert es mindestens?**') }));
    box.appendChild(h('div', { class: 'zstates' }, TAFIX.map(f => h('button', { type: 'button', class: 'zst' + (q2 ? (f === sc.fix ? ' ok' : f === q2 ? ' bad' : '') : ''), disabled: !!q2, onclick: () => { q2 = f; paint(); } }, f))));
    if (!q2) return;
    box.appendChild(h('div', { class: 'fb ' + (q2 === sc.fix ? 'ok' : 'bad') }, h('h4', null, q2 === sc.fix ? '✓ ' + sc.fix : '✗ Richtig: ' + sc.fix), h('p', { html: fmt(sc.fixWhy) })));
    const nx = TAS[(TAS.indexOf(sc) + 1) % TAS.length];
    box.appendChild(h('div', { class: 'row', style: { marginTop: '10px' } }, h('button', { type: 'button', class: 'btn primary', onclick: () => { sc = nx; pos = 0; q1 = q2 = null; $$('.choice button', main).forEach(b => { const on = b.dataset.v === String(TAS.indexOf(nx)); b.classList.toggle('on', on); }); paint(); } }, 'Nächster Ablauf →')));
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, pick, box));
  main.appendChild(simExLinks(['tf_ta', 'sz_lost', 'm_iso']));
  paint();
});
