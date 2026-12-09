/* =====================================================================
   43-fd.js · Funktionale Abhängigkeiten: Hülle, Schlüssel, Normalformen,
   Zerlegung (2NF: partielle, 3NF: transitive Abhängigkeiten – Dekompo-
   sitionsverfahren der Vorlesung), Abhängigkeitstreue, Verbundtreue.
   Attribute: einzelne Großbuchstaben (EF → A) oder Namen mit Komma
   (Name, Weingut → Preis).
   ===================================================================== */
const FD = (() => {
  const uniq = a => [...new Set(a)];
  const sort = a => uniq(a).sort((x, y) => x.localeCompare(y, 'de'));
  const sub = (a, b) => a.every(x => b.includes(x));
  function side(t, names) {
    t = t.trim().replace(/[{}]/g, '');
    if (names || /[,\s]/.test(t)) return sort(t.split(/[,\s]+/).filter(Boolean));
    return sort(t.split(''));
  }
  function parse(src, R) {
    const names = !!(R && R.some(a => a.length > 1));
    return String(src).split(/[;\n]+/).map(x => x.trim()).filter(Boolean).map(line => {
      const m = line.split(/->|→|=>/);
      if (m.length !== 2) throw new Error('„' + line + '“: Form X → Y erwartet');
      const l = side(m[0], names), r = side(m[1], names);
      if (!l.length || !r.length) throw new Error('„' + line + '“: leere Seite');
      return { l, r };
    });
  }
  const join = a => a.every(x => x.length === 1) ? a.join('') : a.join(', ');
  const fstr = F => F.map(f => join(f.l) + ' → ' + join(f.r)).join('; ');
  function closure(X, F) {
    let c = sort(X), ch = true;
    while (ch) { ch = false; for (const f of F) if (sub(f.l, c) && !sub(f.r, c)) { c = sort([...c, ...f.r]); ch = true; } }
    return c;
  }
  function closureSteps(X, F) {
    let c = sort(X); const out = ['Start: {' + join(c) + '}'];
    let ch = true;
    while (ch) { ch = false; for (const f of F) if (sub(f.l, c) && !sub(f.r, c)) { const add = f.r.filter(a => !c.includes(a)); c = sort([...c, ...f.r]); out.push(join(f.l) + ' → ' + join(f.r) + ' anwendbar (' + join(f.l) + ' ⊆ Hülle) → + ' + join(add) + ' = {' + join(c) + '}'); ch = true; } }
    out.push('Keine FD bringt mehr etwas Neues → fertig.');
    return out;
  }
  function subsets(R, maxN = 4096) {
    const out = [], n = R.length;
    for (let mask = 1; mask < (1 << n) && out.length < maxN; mask++) out.push(R.filter((_, i) => mask & (1 << i)));
    return out.sort((a, b) => a.length - b.length);
  }
  function keys(R, F) {
    R = sort(R); const ks = [];
    for (const X of subsets(R)) {
      if (ks.some(k => sub(k, X))) continue;
      if (sub(R, closure(X, F))) ks.push(X);
    }
    return ks;
  }
  /* Projektion von F auf Ri: X → A mit X ⊆ Ri minimal */
  function project(Ri, F) {
    Ri = sort(Ri); const out = [];
    for (const X of subsets(Ri)) {
      const add = closure(X, F).filter(a => Ri.includes(a) && !X.includes(a));
      add.forEach(A => { if (!out.some(f => f.r[0] === A && sub(f.l, X))) out.push({ l: X, r: [A] }); });
    }
    // gleiche linke Seiten zusammenfassen
    const g = new Map(); out.forEach(f => { const k = f.l.join('|'); g.set(k, { l: f.l, r: sort([...(g.get(k) || { r: [] }).r, ...f.r]) }); });
    return [...g.values()];
  }
  function analyze(R, F, given) {
    R = sort(R);
    const P = given ? F : project(R, F);
    const ks = keys(R, P), prime = sort(ks.flat());
    const sk = X => sub(R, closure(X, P));
    const partial = [], trans = [], bc = [];
    ks.forEach(K => { if (K.length < 2) return; subsets(K).filter(S => S.length < K.length).forEach(S => {
      const dep0 = closure(S, P).filter(a => !prime.includes(a) && !S.includes(a));
      const dep = dep0.filter(a => !subsets(S).some(T => T.length < S.length && closure(T, P).includes(a)));
      if (dep.length && !partial.some(p => p.l.join() === S.join())) partial.push({ l: S, r: dep, K });
    }); });
    P.forEach(f => f.r.forEach(A => {
      if (f.l.includes(A) || sk(f.l)) return;
      bc.push({ l: f.l, a: A });
      if (!prime.includes(A)) trans.push({ l: f.l, a: A, K: ks.find(K => !sub(f.l, K)) || ks[0] });
    }));
    const realTrans = trans.filter(t => !partial.some(p => sub(t.l, p.l) && p.r.includes(t.a)));
    const nf = partial.length ? '1NF' : trans.length ? '2NF' : bc.length ? '3NF' : 'BCNF';
    const reasons = ['Schlüssel: ' + ks.map(join).join(', ') + ' · Primattribute: ' + (prime.join(', ') || '–')];
    if (partial.length) partial.forEach(p => reasons.push('Partielle Abhängigkeit: ' + join(p.l) + ' → ' + join(p.r) + ' (' + join(p.l) + ' ist echter Teil des Schlüssels ' + join(p.K) + ') → nicht 2NF.'));
    else reasons.push('Keine partielle Abhängigkeit eines Nicht-Primattributs von einem Schlüsselteil → 2NF erfüllt.');
    if (!partial.length) {
      if (trans.length) trans.forEach(t => reasons.push('Transitive Abhängigkeit: ' + join(t.K) + ' → ' + join(t.l) + ' → ' + t.a + ' (' + join(t.l) + ' ist kein Schlüssel, ' + t.a + ' kein Primattribut) → nicht 3NF.'));
      else reasons.push('Kein Nicht-Primattribut transitiv abhängig → 3NF erfüllt.');
      if (!trans.length) {
        if (bc.length) bc.forEach(b => reasons.push('BCNF verletzt: ' + join(b.l) + ' → ' + b.a + ', aber ' + join(b.l) + ' ist kein Superschlüssel (' + b.a + ' ist Primattribut).'));
        else reasons.push('Jede linke Seite ist Superschlüssel → BCNF.');
      }
    }
    return { R, F: P, keys: ks, prime, partial, trans: realTrans.length ? realTrans : trans, bc, nf, reasons };
  }
  /* Abhängigkeitstreue: F ≡ {K → Ri} ? */
  function preserves(schemas, F) {
    const G = []; schemas.forEach(S => S.keys.forEach(K => G.push({ l: K, r: S.R })));
    const lost = F.filter(f => !sub(f.r, closure(f.l, G)));
    return { ok: !lost.length, lost };
  }
  return { parse, fstr, closure, closureSteps, keys, project, analyze, preserves, join, sort, sub };
})();

/* ---------- Werkstatt ---------- */
const FD_PRESETS = [
  { n: '04-05 · R(A,B,C,D,E,F)', R: 'A,B,C,D,E,F', F: 'EF -> A; F -> D; C -> B; E -> BC' },
  { n: '04-01 · ABCDE', R: 'A,B,C,D,E', F: 'A->B; A->CD; A->E; CD->E; EC->B' },
  { n: '04-02 · ABCD', R: 'A,B,C,D', F: 'A->B; B->C; B->D' },
  { n: '04-03 · ABCDEGH', R: 'A,B,C,D,E,G,H', F: 'A->D; AB->DE; CE->G; E->H; H->D' },
  { n: 'Folie: Weine (2NF/3NF)', R: 'Name, Weingut, Preis, Farbe, Anbaugebiet, Region', F: 'Name, Weingut -> Preis; Name -> Farbe; Weingut -> Anbaugebiet, Region; Anbaugebiet -> Region' },
  { n: 'Folie: Adresse POSH (3NF, nicht BCNF)', R: 'P,O,S,H', F: 'P->O; OSH->P' },
  { n: 'Folie: Weingut/Händler (BCNF)', R: 'Name, Weingut, Preis, Händler', F: 'Name, Weingut -> Preis; Weingut -> Händler; Händler -> Weingut' }
];
route(/^\/sim\/fd$/, main => {
  simIntro(main, 'FD- & Normalform-Werkstatt', 'FDs eingeben, **Attributhülle** und **Schlüssel** bestimmen, Normalform prüfen und per Klick zerlegen – genau wie im **Dekompositionsverfahren**: bei K → X → A wird **XA** abgespalten, A verlässt das Ausgangsschema.');
  const preset = h('select', null, FD_PRESETS.map((p, i) => h('option', { value: i }, p.n)));
  const rIn = h('input', { type: 'text', class: 'wide', spellcheck: 'false', 'aria-label': 'Attribute' });
  const fIn = h('textarea', { rows: 3, class: 'raexprin', spellcheck: 'false', 'aria-label': 'Funktionale Abhängigkeiten' });
  const xIn = h('input', { type: 'text', style: { width: '120px' }, spellcheck: 'false', placeholder: 'z. B. EF', 'aria-label': 'Attributmenge für die Hülle' });
  const hullOut = h('div', { class: 'small' }), anaOut = h('div'), decOut = h('div');
  let R = [], F = [], schemas = [], hist = [];
  preset.addEventListener('change', () => load(FD_PRESETS[preset.value]));
  function load(p) { rIn.value = p.R; fIn.value = p.F; read(); }
  function read() {
    anaOut.innerHTML = ''; decOut.innerHTML = '';
    try {
      R = FD.sort(rIn.value.split(/[,\s]+/).filter(Boolean)); if (R.length < 2) throw new Error('Mindestens zwei Attribute.');
      if (R.length > 12) throw new Error('Höchstens 12 Attribute.');
      F = FD.parse(fIn.value, R);
      F.forEach(f => [...f.l, ...f.r].forEach(a => { if (!R.includes(a)) throw new Error('Attribut „' + a + '“ steht nicht in R.'); }));
    } catch (e) { anaOut.appendChild(h('div', { class: 'fb bad' }, h('p', null, e.message))); return; }
    schemas = [mk(R)]; hist = [];
    hull(); paint();
  }
  const mk = Ri => { const a = FD.analyze(Ri, F); return { R: a.R, keys: a.keys, a }; };
  function hull() {
    hullOut.innerHTML = '';
    const X = FD.sort((xIn.value.includes(',') || xIn.value.includes(' ') ? xIn.value.split(/[,\s]+/) : xIn.value.toUpperCase().split('')).filter(a => R.includes(a)));
    if (!X.length) { hullOut.textContent = 'Attributmenge eingeben, z. B. ' + (FD.keys(R, F)[0] || []).join(''); return; }
    hullOut.innerHTML = FD.closureSteps(X, F).map(esc).join('<br>') + '<br><b>{' + FD.join(X) + '}⁺ = {' + FD.join(FD.closure(X, F)) + '}</b>' + (FD.sub(R, FD.closure(X, F)) ? ' → Superschlüssel' + (FD.keys(R, F).some(k => k.join() === X.join()) ? ' und minimal → <b>Schlüssel</b>' : ' (nicht minimal)') : '');
  }
  function paint() {
    anaOut.innerHTML = '';
    const a0 = FD.analyze(R, F, true);
    anaOut.appendChild(h('div', { class: 'card' }, h('h3', null, 'Analyse von R(' + FD.join(R) + ')'),
      h('p', { html: '<span class="pill n">' + a0.nf + '</span> ' + a0.reasons.map(esc).join('<br>') })));
    decOut.innerHTML = '';
    decOut.appendChild(h('div', { class: 'sechead' }, 'Zerlegung (' + schemas.length + ' Schema' + (schemas.length > 1 ? 'ta' : '') + ')'));
    schemas.forEach((S, si) => {
      const a = S.a;
      const card = h('div', { class: 'card fdschema ' + (a.nf === 'BCNF' || a.nf === '3NF' ? 'good' : '') },
        h('div', { class: 'row' }, h('b', { class: 'mono', html: 'R' + (si + 1) + '(' + S.R.map(x => a.prime.includes(x) && S.keys[0].includes(x) ? '<u>' + esc(x) + '</u>' : esc(x)).join(', ') + ')' }), h('span', { class: 'pill ' + (a.nf === 'BCNF' ? 's' : a.nf === '3NF' ? 's' : 'r') }, a.nf), h('span', { class: 'spacer' }), h('span', { class: 'small muted' }, 'Schlüssel: ' + S.keys.map(FD.join).join(', '))),
        h('div', { class: 'small muted mono' }, 'FDs: ' + (FD.fstr(a.F) || '–')));
      const acts = h('div', { class: 'row wrap', style: { marginTop: '8px' } });
      a.partial.forEach(p => acts.appendChild(h('button', { type: 'button', class: 'btn sm', onclick: () => split(si, p.l, p.r, '2NF: partielle Abhängigkeit ' + FD.join(p.l) + ' → ' + FD.join(p.r)) }, '2NF: ' + FD.join(p.l) + ' → ' + FD.join(p.r) + ' abspalten')));
      if (!a.partial.length) a.trans.forEach(t => acts.appendChild(h('button', { type: 'button', class: 'btn sm', onclick: () => split(si, t.l, [t.a], '3NF: transitiv ' + FD.join(t.K) + ' → ' + FD.join(t.l) + ' → ' + t.a) }, '3NF: ' + FD.join(t.K) + ' → ' + FD.join(t.l) + ' → ' + t.a)));
      if (a.nf === '3NF') a.bc.forEach(b => acts.appendChild(h('button', { type: 'button', class: 'btn sm ghost', onclick: () => split(si, b.l, [b.a], 'BCNF: ' + FD.join(b.l) + ' → ' + b.a) }, 'BCNF: ' + FD.join(b.l) + ' → ' + b.a + ' abspalten')));
      if (acts.childNodes.length) card.appendChild(acts);
      decOut.appendChild(card);
    });
    const pr = FD.preserves(schemas, F), uk = FD.keys(R, F);
    const verb = schemas.some(S => uk.some(K => FD.sub(K, S.R)));
    const dupKeys = schemas.filter((S, i) => schemas.some((T, j) => j < i && S.keys.some(k => T.keys.some(q => q.join() === k.join()))));
    decOut.appendChild(h('div', { class: 'ref' },
      h('div', { class: 'rule', html: '<span class="rname">T1 Abhängigkeitstreue</span>' + (pr.ok ? '✓ F ist äquivalent zu den Schlüsselabhängigkeiten.' : '✗ Nicht über Schlüsselabhängigkeiten prüfbar: <b>' + esc(FD.fstr(pr.lost)) + '</b>') }),
      h('div', { class: 'rule', html: '<span class="rname">T2 Verbundtreue</span>' + (schemas.length === 1 ? 'keine Zerlegung' : verb ? '✓ Ein Schema enthält einen Universalschlüssel (' + uk.map(FD.join).join(' / ') + ').' : '✗ Kein Schema enthält einen Universalschlüssel → Original evtl. nicht per ⋈ rekonstruierbar.') }),
      h('div', { class: 'rule', html: '<span class="rname">S2 Minimalität</span>' + (dupKeys.length ? '✗ Schemata mit gleichem Schlüssel (' + dupKeys.map(S => S.keys.map(FD.join).join('/')).join(', ') + ') könnten zusammengefasst werden.' : '✓ keine zwei Schemata mit demselben Schlüssel.') })));
    if (hist.length) decOut.appendChild(h('div', { class: 'small muted', html: '<b>Schritte:</b><br>' + hist.map((x, i) => (i + 1) + '. ' + esc(x)).join('<br>') }));
    decOut.appendChild(h('div', { class: 'row', style: { marginTop: '10px' } }, hist.length ? h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { hist = []; schemas = [mk(R)]; paint(); } }, '↺ Zerlegung zurücksetzen') : null, schemas.length > 1 && dupKeys.length ? h('button', { type: 'button', class: 'btn sm ghost', onclick: mergeSame }, 'Gleiche Schlüssel zusammenfassen') : null));
  }
  function split(si, X, A, why) {
    const S = schemas[si];
    const R2 = FD.sort([...X, ...A]), R1 = S.R.filter(x => !A.includes(x));
    schemas.splice(si, 1, mk(R1), mk(R2));
    hist.push(why + ' → R(' + FD.join(R1) + ') und R(' + FD.join(R2) + ')');
    paint();
  }
  function mergeSame() {
    const out = [];
    schemas.forEach(S => { const T = out.find(T => T.keys.some(k => S.keys.some(q => q.join() === k.join()))); if (T) { const n = mk(FD.sort([...T.R, ...S.R])); out.splice(out.indexOf(T), 1, n); } else out.push(S); });
    hist.push('Schemata mit gleichem Schlüssel zusammengefasst (Minimalität)'); schemas = out; paint();
  }
  [rIn, fIn].forEach(i => i.addEventListener('change', read));
  xIn.addEventListener('input', hull);
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } },
    h('div', { class: 'ctrl' }, h('label', null, 'Beispiel', preset)),
    h('div', { class: 'ctrl' }, h('label', { style: { flex: '1 1 260px' } }, 'Attribute R', rIn)),
    h('label', { class: 'small muted' }, 'FDs (mit ; oder Zeilenumbruch trennen)'), fIn,
    h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { type: 'button', class: 'btn sm primary', onclick: read }, 'Übernehmen'))));
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, h('h3', null, 'Attributhülle X⁺'), h('div', { class: 'ctrl' }, h('label', null, 'X =', xIn)), hullOut));
  main.appendChild(anaOut); main.appendChild(decOut);
  load(FD_PRESETS[0]); xIn.value = 'EF'; hull();
  main.appendChild(safeBox([
    '**Hülle X⁺**: mit X starten, jede FD Y → Z mit Y ⊆ Hülle anwenden, bis nichts Neues dazukommt. **X⁺ = R → X Superschlüssel**; minimal → **Schlüssel**.',
    'Attribute, die auf **keiner rechten Seite** stehen, gehören in **jeden** Schlüssel.',
    '**2NF**: kein Nicht-Primattribut hängt von einem **echten Teil** eines Schlüssels ab (keine partielle Abhängigkeit).',
    '**3NF**: kein Nicht-Primattribut hängt **transitiv** von einem Schlüssel ab (K → X → A, X kein Schlüssel).',
    '**BCNF**: jede linke Seite einer FD ist **Superschlüssel** (auch Primattribute werden geprüft). BCNF ⇒ 3NF, aber BCNF kann die **Abhängigkeitstreue** zerstören.'
  ]));
  main.appendChild(simExLinks(SIMS.find(z => z.id === 'fd').ex));
});
