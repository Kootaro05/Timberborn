/* =====================================================================
   40-sims.js · Simulator-Übersicht, gemeinsame Helfer und Rechenaufgaben
   (GEN). Die Simulatoren selbst: 41-btree-ui, 42-ra, 43-fd, 44-er.
   ===================================================================== */
const SIMS = [
  { id: 'btree', t: 'B-Baum-Simulator', d: 'Einfügen mit Split, Löschen mit Ausgleichen/Vereinigung – Schritt für Schritt. Abfragemodus: Baum nach jeder Operation selbst notieren. Mit allen Folgen aus 07-01/07-02.', ex: ['c_bbaum', 'c_bdel'] },
  { id: 'ra', t: 'Relationenalgebra-Labor', d: 'Ausdrücke wie π[B](R1 ⋈ σ[F=f1](R2 ⋈ R3)) eintippen, Ergebnis und alle Zwischenergebnisse sehen. Tabellen aus 03-02 und der Weindatenbank.', ex: ['r_0302_1', 'r_rand'] },
  { id: 'fd', t: 'FD- & Normalform-Werkstatt', d: 'Attributhülle, Schlüssel, Primattribute, 2NF/3NF/BCNF-Check und Zerlegung per Klick (Dekompositionsverfahren) – inkl. Abhängigkeitstreue.', ex: ['c_huelle', 'c_schluessel', 'c_nf'] },
  { id: 'join', t: 'JOIN-Visualisierer', d: 'Natürlicher, linker, rechter und voller Verbund sowie Produkt an zwei kleinen Tabellen: Welche Zeilen finden einen Partner, wo entsteht NULL? Erst Zeilenzahl schätzen, dann auflösen.', ex: ['bd_left', 'tf_join'] },
  { id: 'ta', t: 'Transaktionen Schritt für Schritt', d: 'Lost Update, Dirty Read, Nonrepeatable Read und Phantom als Ablauf zweier Transaktionen – durchsteppen, Problem erkennen, Gegenmittel wählen.', ex: ['tf_ta', 'sz_lost'] },
  { id: 'er', t: 'ER → Relationen: Abbildungsregeln', d: 'Intervalle an einer Beziehung wählen und sehen, welche Relationenschemata, Schlüssel und Fremdschlüssel entstehen – und wann man verschmelzen darf.', ex: [] }
];
function simIntro(main, title, lead) {
  crumb(['Üben', '#/ueben'], ['Abläufe', '#/sim'], title);
  main.appendChild(h('p', { class: 'eyebrow' }, 'Interaktiver Ablauf'));
  main.appendChild(h('h1', null, title));
  if (lead) main.appendChild(h('p', { class: 'tag', html: fmt(lead) }));
}
function simExLinks(ids) {
  if (!ids || !ids.length) return null;
  return h('div', { class: 'row', style: { marginTop: '18px' } }, h('span', { class: 'muted small' }, 'Übungsaufgaben:'), ids.map(id => DATA.ex[id] && h('a', { class: 'btn sm', href: '#/ex/' + id, html: fmt(DATA.ex[id].title) })));
}
function safeBox(items) { return h('div', { class: 'ref' }, h('h4', null, 'Klausur-Safe'), h('div', { html: ul(items) })); }

route(/^\/sim$/, main => {
  crumb(['Üben', '#/ueben'], 'Interaktive Abläufe');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Üben · Schritt für Schritt'));
  main.appendChild(h('h1', null, 'Interaktive Abläufe'));
  main.appendChild(h('p', { class: 'tag' }, 'Selbst rechnen lassen, Schritt für Schritt nachvollziehen, dann im Abfragemodus selbst entscheiden. Jede Klausuraufgabe hat hier ihr Werkzeug.'));
  main.appendChild(h('div', { class: 'simgrid', style: { marginTop: '22px' } }, SIMS.map(sm => h('a', { class: 'card link', href: '#/sim/' + sm.id }, h('h3', null, sm.t), h('p', { class: 'muted small', html: fmt(sm.d) })))));
});

/* ---------- Mengen-Helfer für Attribut-Eingaben ---------- */
const setKey = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').split('').sort().join('');
function sameKeyList(input, keys) {
  // "EF" oder "AB, AC" → Liste von Attributmengen, Reihenfolge egal
  const got = String(input || '').split(/[;,/|]|\bund\b/i).map(setKey).filter(Boolean).sort();
  const exp = keys.map(k => k.join('')).map(setKey).sort();
  return JSON.stringify([...new Set(got)]) === JSON.stringify(exp);
}

/* ---------- Rechenaufgaben-Generatoren ---------- */
const LETTERS = 'ABCDEFGH';
function randFDs() {
  for (let tries = 0; tries < 60; tries++) {
    const n = rnd(5, 6), R = LETTERS.slice(0, n).split('');
    const F = []; const k = rnd(3, 5);
    for (let i = 0; i < k; i++) {
      const l = shuffle(R).slice(0, rnd(1, 2)).sort();
      const r = shuffle(R.filter(a => !l.includes(a))).slice(0, rnd(1, 2)).sort();
      if (!F.some(f => f.l.join() === l.join() && f.r.join() === r.join())) F.push({ l, r });
    }
    const keys = FD.keys(R, F);
    if (keys.length >= 1 && keys.length <= 3 && keys.every(K => K.length < n - 1)) return { R, F, keys };
  }
  return { R: 'ABCDEF'.split(''), F: FD.parse('EF->A; F->D; C->B; E->BC'), keys: [['E', 'F']] };
}
GEN.huelle = () => {
  const { R, F } = randFDs();
  const X = shuffle(R).slice(0, rnd(1, 2)).sort();
  const cl = FD.closure(X, F);
  return {
    q: 'R(' + R.join(', ') + ') mit **F = {' + FD.fstr(F) + '}**. Berechne die Attributhülle **{' + X.join('') + '}⁺**.',
    fields: [{ l: '{' + X.join('') + '}⁺ =', text: true, ph: 'z. B. ABD', show: cl.join(''), chk: v => setKey(v) === setKey(cl.join('')) }],
    sol: '<p>' + FD.closureSteps(X, F).map(s => esc(s)).join('<br>') + '</p><p>Ergebnis: <b>{' + X.join('') + '}⁺ = ' + cl.join('') + '</b>' + (cl.length === R.length ? ' → ' + X.join('') + ' ist Superschlüssel.' : '') + '</p>'
  };
};
GEN.schluessel = () => {
  const { R, F, keys } = randFDs();
  const core = R.filter(a => !F.some(f => f.r.includes(a)));
  return {
    q: 'R(' + R.join(', ') + ') mit **F = {' + FD.fstr(F) + '}**. Bestimme **alle Schlüsselkandidaten** (mehrere mit Komma trennen).',
    fields: [{ l: 'Schlüssel', text: true, ph: 'z. B. AB, AC', show: keys.map(k => k.join('')).join(', '), chk: v => sameKeyList(v, keys) }],
    sol: '<p>Attribute, die auf keiner rechten Seite stehen, müssen in <b>jedem</b> Schlüssel sein: <b>' + (core.join('') || '–') + '</b>' + (core.length ? ' (' + core.join('') + '⁺ = ' + FD.closure(core, F).join('') + ')' : '') + '.</p><p>Dann so lange minimal ergänzen, bis die Hülle alle Attribute enthält: <b>' + keys.map(k => k.join('')).join(', ') + '</b>. Primattribute: ' + [...new Set(keys.flat())].sort().join(', ') + '.</p>'
  };
};
GEN.nf = () => {
  const { R, F } = randFDs();
  const a = FD.analyze(R, F);
  return {
    q: 'R(' + R.join(', ') + ') mit **F = {' + FD.fstr(F) + '}**. Schlüssel: ' + a.keys.map(k => k.join('')).join(', ') + '. In welcher **höchsten Normalform** ist R? (1NF, 2NF, 3NF oder BCNF)',
    fields: [{ l: 'Höchste NF', text: true, ph: '2NF', show: a.nf, chk: v => norm(v).replace(/\s/g, '').toUpperCase() === a.nf.toUpperCase() }],
    sol: '<p>' + a.reasons.map(r => esc(r)).join('<br>') + '</p><p>→ <b>' + a.nf + '</b></p>'
  };
};
const BSEQ = [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 12, 2, 11, 3, 10, 4, 9, 5, 8, 6, 7], [12, 3, 10, 5, 6, 1, 2, 11, 9, 4, 7, 8]];
GEN.bbaum = () => {
  const m = 1, n = rnd(6, 9);
  const seq = shuffle(Array.from({ length: 15 }, (_, i) => i + 1)).slice(0, n);
  const log = []; const t = BT.build(seq, m, log);
  return {
    q: 'Baue einen **B-Baum der Ordnung m = 1** (1 bis 2 Schlüssel pro Seite) durch Einfügen von <b>' + seq.join(', ') + '</b>. Notiere den Endbaum ebenenweise: Ebenen mit <code>/</code>, Seiten mit <code>|</code> trennen, z. B. <code>4 / 2 | 6 8</code>.',
    fields: [{ l: 'Endbaum', text: true, ph: '4 / 2 | 6 8 / 1 | 3 | 5 | 7 | 9', show: BT.str(t), chk: v => BT.sameLevels(BT.parse(v), BT.levels(t)) }],
    after: inputs => btPreview(inputs[0].inp),
    sol: '<p>Endbaum: <code>' + BT.str(t) + '</code></p>' + btSvgHTML(t) + '<p class="small muted">Alle Zwischenschritte: Simulator „B-Baum“ → Folge ' + seq.join(',') + ' eingeben.</p>'
  };
};
GEN.bdel = () => {
  const m = 1, seq = pick(BSEQ.concat([shuffle(Array.from({ length: 12 }, (_, i) => i + 1))]));
  const t0 = BT.build(seq, m);
  const all = BT.levels(t0).flat(2);
  const dels = shuffle(all).slice(0, 2);
  let vars = [t0];
  dels.forEach(d => { vars = vars.flatMap(t => BT.removeVariants(t, d, m)); });
  const uniq = [...new Map(vars.map(t => [BT.str(t), t])).values()];
  return {
    q: 'Gegeben ist der B-Baum (m = 1):' + btSvgHTML(t0) + '<p><code>' + BT.str(t0) + '</code></p>Lösche nacheinander <b>' + dels.join(', dann ') + '</b>. Notiere den Endbaum ebenenweise.',
    fields: [{ l: 'Endbaum', text: true, ph: '4 / 2 | 6 8 / …', show: BT.str(uniq[0]), chk: v => uniq.some(t => BT.sameLevels(BT.parse(v), BT.levels(t))) }],
    after: inputs => btPreview(inputs[0].inp),
    sol: '<p>Endbaum: <code>' + BT.str(uniq[0]) + '</code>' + (uniq.length > 1 ? ' (ebenfalls richtig, wenn du zuerst den rechten Nachbarn nimmst: <code>' + uniq.slice(1).map(BT.str).join('</code>, <code>') + '</code>)' : '') + '</p>' + btSvgHTML(uniq[0]) + '<p class="small muted">Regeln: Blatt → direkt löschen; innere Seite → durch das nächstkleinere Element ersetzen; Unterlauf → Ausgleichen, wenn ein Nachbar > m hat, sonst Vereinigung mit dem Vaterelement.</p>'
  };
};

/* Zufallsaufgabe: Tupelanzahl */
GEN.racount = () => {
  const n = rnd(2, 5), m = rnd(2, 4);
  const v = pick(['×', '∪', '⋈k']);
  if (v === '×') return { q: 'R hat **' + n + '** Tupel, S hat **' + m + '** Tupel (keine gemeinsamen Attribute). Wie viele Tupel hat **R × S** und wie viele **R ⋈ S**?', fields: [{ l: '|R × S|', a: n * m, tol: 0 }, { l: '|R ⋈ S|', a: n * m, tol: 0 }], sol: '<p>|R × S| = ' + n + ' · ' + m + ' = <b>' + n * m + '</b>. Ohne gemeinsame Attribute ist der Verbund gleich dem Produkt → ebenfalls <b>' + n * m + '</b>.</p>' };
  if (v === '∪') { const k = rnd(0, Math.min(n, m)); return { q: 'R und S haben dieselben Attribute. |R| = **' + n + '**, |S| = **' + m + '**, **' + k + '** Tupel kommen in beiden vor. Wie groß sind R ∪ S, R − S und R ∩ S?', fields: [{ l: '|R ∪ S|', a: n + m - k, tol: 0 }, { l: '|R − S|', a: n - k, tol: 0 }, { l: '|R ∩ S|', a: k, tol: 0 }], sol: '<p>Mengen: Duplikate zählen einmal. ∪ = ' + n + ' + ' + m + ' − ' + k + ' = <b>' + (n + m - k) + '</b>; − = ' + n + ' − ' + k + ' = <b>' + (n - k) + '</b>; ∩ = <b>' + k + '</b>.</p>' }; }
  const fk = rnd(3, 6); return { q: 'WEINE hat **' + fk + '** Tupel, jedes Weingut in WEINE ist Fremdschlüssel auf ERZEUGER(Weingut) (Primärschlüssel), ERZEUGER hat **' + (fk + 1) + '** Tupel. Wie viele Tupel hat WEINE ⋈ ERZEUGER?', fields: [{ l: '|WEINE ⋈ ERZEUGER|', a: fk, tol: 0 }], sol: '<p>Jeder Wein findet wegen des Fremdschlüssels <b>genau einen</b> Erzeuger (Weingut ist dort Schlüssel) → <b>' + fk + '</b>. Erzeuger ohne Wein fallen als dangling tuples weg.</p>' };
};

GEN.bplus = () => {
  const k = pick([10, 50, 100, 200]), n = pick([1e4, 1e5, 1e6, 1e7, 1e8]);
  const hgt = Math.ceil(Math.log(n) / Math.log(k) - 1e-9);
  return { q: 'Ein B⁺-Baum hat **' + k + ' Schlüssel pro Seite**, gespeichert sind **' + n.toLocaleString('de-DE') + '** Datensätze. Wie viele Seitenzugriffe braucht eine Suche im schlechtesten Fall etwa? (⌈log_' + k + ' n⌉)',
    fields: [{ l: 'Seitenzugriffe', a: hgt, tol: 0 }],
    sol: '<p>' + k + '<sup>' + (hgt - 1) + '</sup> = ' + (k ** (hgt - 1)).toLocaleString('de-DE') + ' &lt; ' + n.toLocaleString('de-DE') + ' ≤ ' + k + '<sup>' + hgt + '</sup> = ' + (k ** hgt).toLocaleString('de-DE') + ' → <b>' + hgt + '</b> Zugriffe. Vorlesung: 50 Schlüssel, 1 Mio. Datensätze → log₅₀ 10⁶ ≈ 4.</p>' };
};
