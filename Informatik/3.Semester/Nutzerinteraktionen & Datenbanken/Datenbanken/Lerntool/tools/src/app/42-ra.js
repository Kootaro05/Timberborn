/* =====================================================================
   42-ra.js · Relationenalgebra: Parser + Auswertung (Mengensemantik),
   Labor-Simulator und Übungstyp „rapick“ (Ergebnistupel ankreuzen).
   Syntax (Unicode oder ASCII):
     π[A,B](R)  pi_A,B(R)          σ[F='f1' ∨ F='f4'](R)  sigma_B=b1(R)
     β[Neu←Alt](R)  beta_Neu<-Alt(R)
     R ⋈ S (join) · R × S (x, cross) · R ⟕ S (ljoin) · R ⟖ S (rjoin) · R ⟗ S (fjoin)
     R ∪ S (union) · R − S (minus, -) · R ∩ S (intersect)
   Verbunde binden stärker als Mengenoperationen; Klammern wie gewohnt.
   ===================================================================== */
const RA_DB = {
  '0302': { n: 'Übung 03-02 (R1, R2, R3)', rel: {
    R1: { attrs: ['A', 'B', 'C'], rows: [['a1', 'b1', 'c1'], ['a2', 'b2', 'c1'], ['a3', 'b2', 'c2']] },
    R2: { attrs: ['C', 'D', 'E'], rows: [['c1', 'd2', 'b1'], ['c2', 'd2', 'b3'], ['c3', 'd2', 'b2']] },
    R3: { attrs: ['A', 'C', 'F'], rows: [['a1', 'c1', 'f1'], ['a2', 'c4', 'f2'], ['a3', 'c5', 'f3']] } } },
  wein: { n: 'Weindatenbank (Vorlesung)', rel: {
    WEINE: { attrs: ['WeinID', 'Name', 'Farbe', 'Jahrgang', 'Weingut'], rows: [['1042', 'La Rose Grand Cru', 'Rot', '1998', 'Château La Rose'], ['2168', 'Creek Shiraz', 'Rot', '2003', 'Creek'], ['3456', 'Zinfandel', 'Rot', '2004', 'Helena'], ['2171', 'Pinot Noir', 'Rot', '2001', 'Creek'], ['3478', 'Pinot Noir', 'Rot', '1999', 'Helena'], ['4711', 'Riesling Reserve', 'Weiß', '1999', 'Müller'], ['4961', 'Chardonnay', 'Weiß', '2002', 'Bighorn']] },
    ERZEUGER: { attrs: ['Weingut', 'Anbaugebiet', 'Region'], rows: [['Creek', 'Barossa Valley', 'Südaustralien'], ['Helena', 'Napa Valley', 'Kalifornien'], ['Château La Rose', 'Saint-Emilion', 'Bordeaux'], ['Château La Pointe', 'Pomerol', 'Bordeaux'], ['Müller', 'Rheingau', 'Hessen'], ['Bighorn', 'Napa Valley', 'Kalifornien']] } } }
};

const RA = (() => {
  const OPS = { '⋈': 'join', 'join': 'join', '×': 'cross', 'x': 'cross', 'cross': 'cross', 'times': 'cross', '⟕': 'ljoin', 'ljoin': 'ljoin', '⟖': 'rjoin', 'rjoin': 'rjoin', '⟗': 'fjoin', 'fjoin': 'fjoin',
    '∪': 'union', 'union': 'union', '−': 'minus', '-': 'minus', 'minus': 'minus', '\\': 'minus', '∩': 'inter', 'intersect': 'inter' };
  const SETOP = { union: 1, minus: 1, inter: 1 };
  const SYM = { join: '⋈', cross: '×', ljoin: '⟕', rjoin: '⟖', fjoin: '⟗', union: '∪', minus: '−', inter: '∩' };

  function parse(src) {
    let i = 0; const s = String(src);
    const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
    const err = m => { throw new Error(m + ' (bei Zeichen ' + (i + 1) + ')'); };
    function peekOp() {
      ws();
      for (const sym of ['⋈', '×', '⟕', '⟖', '⟗', '∪', '−', '-', '∩', '\\']) if (s[i] === sym) return [sym, 1];
      const m = /^[A-Za-z]+/.exec(s.slice(i));
      if (m && OPS[m[0].toLowerCase()] && !/^[A-Za-z0-9_]/.test(s.slice(i + m[0].length, i + m[0].length + 1))) return [m[0].toLowerCase(), m[0].length];
      return null;
    }
    function sub() { // Index eines Operators: [ … ] oder _… bis zur nächsten '(' auf Ebene 0
      ws(); let t;
      if (s[i] === '[' || s[i] === '{') { const close = s[i] === '[' ? ']' : '}'; const j = s.indexOf(close, i); if (j < 0) err('„' + close + '“ fehlt'); t = s.slice(i + 1, j); i = j + 1; }
      else { if (s[i] === '_') i++; const j = s.indexOf('(', i); if (j < 0) err('„(“ nach dem Index fehlt'); t = s.slice(i, j); i = j; }
      return t.trim();
    }
    function primary() {
      ws();
      const un = /^(π|pi|project|σ|sigma|select|β|beta|rho|ρ)(?![A-Za-z0-9])/i.exec(s.slice(i));
      if (un) {
        i += un[1].length; const w = un[1].toLowerCase();
        const kind = /^(π|pi|project)$/.test(w) ? 'proj' : /^(σ|sigma|select)$/.test(w) ? 'sel' : 'ren';
        const arg = sub(); ws(); if (s[i] !== '(') err('„(“ fehlt'); i++;
        const e = expr(); ws(); if (s[i] !== ')') err('„)“ fehlt'); i++;
        if (kind === 'proj') return { op: 'proj', attrs: arg.split(/[,\s]+/).filter(Boolean), e };
        if (kind === 'sel') return { op: 'sel', cond: parseCond(arg), src: arg, e };
        return { op: 'ren', map: arg.split(',').map(p => { const m = p.split(/←|<-/); if (m.length !== 2) err('Umbenennung als Neu←Alt'); return [m[0].trim(), m[1].trim()]; }), e };
      }
      if (s[i] === '(') { i++; const e = expr(); ws(); if (s[i] !== ')') err('„)“ fehlt'); i++; return e; }
      const m = /^[A-Za-zÄÖÜäöü_][\wÄÖÜäöü]*/.exec(s.slice(i));
      if (!m) err('Relation oder Operator erwartet');
      i += m[0].length; return { op: 'rel', name: m[0] };
    }
    function joinLevel() {
      let l = primary();
      for (;;) { const p = peekOp(); if (!p || SETOP[OPS[p[0]]]) return l; i += p[1]; l = { op: OPS[p[0]], l, r: primary() }; }
    }
    function expr() {
      let l = joinLevel();
      for (;;) { const p = peekOp(); if (!p || !SETOP[OPS[p[0]]]) return l; i += p[1]; l = { op: OPS[p[0]], l, r: joinLevel() }; }
    }
    const e = expr(); ws(); if (i < s.length) err('Unerwartetes „' + s[i] + '“');
    return e;
  }
  /* Bedingungen: or/∨, and/∧, not/¬, Vergleiche = ≠ != <> < > <= >= ≤ ≥ */
  function parseCond(src) {
    const toks = []; const s = src; let i = 0;
    while (i < s.length) {
      if (/\s/.test(s[i])) { i++; continue; }
      let m;
      if ((m = /^(<=|>=|!=|<>|≤|≥|≠|=|<|>)/.exec(s.slice(i)))) { toks.push({ t: 'cmp', v: { '<=': '≤', '>=': '≥', '!=': '≠', '<>': '≠' }[m[1]] || m[1] }); i += m[1].length; continue; }
      if ('()'.includes(s[i])) { toks.push({ t: s[i] }); i++; continue; }
      if (s[i] === '∧' || s[i] === '&') { toks.push({ t: 'and' }); i += s[i + 1] === '&' ? 2 : 1; continue; }
      if (s[i] === '∨' || s[i] === '|') { toks.push({ t: 'or' }); i += s[i + 1] === '|' ? 2 : 1; continue; }
      if (s[i] === '¬') { toks.push({ t: 'not' }); i++; continue; }
      if (s[i] === "'" || s[i] === '"' || s[i] === '„' || s[i] === '“') { const q = s[i] === '„' ? '“' : s[i]; const j = s.indexOf(q, i + 1); if (j < 0) throw new Error('Anführungszeichen nicht geschlossen'); toks.push({ t: 'lit', v: s.slice(i + 1, j) }); i = j + 1; continue; }
      if ((m = /^[\wÄÖÜäöüß.]+/.exec(s.slice(i)))) { const w = m[0].toLowerCase(); toks.push(w === 'and' || w === 'und' ? { t: 'and' } : w === 'or' || w === 'oder' ? { t: 'or' } : w === 'not' || w === 'nicht' ? { t: 'not' } : { t: 'word', v: m[0] }); i += m[0].length; continue; }
      throw new Error('Unbekanntes Zeichen „' + s[i] + '“ in der Bedingung');
    }
    let p = 0;
    const or = () => { let l = and(); while (toks[p] && toks[p].t === 'or') { p++; l = { op: 'or', l, r: and() }; } return l; };
    const and = () => { let l = not(); while (toks[p] && toks[p].t === 'and') { p++; l = { op: 'and', l, r: not() }; } return l; };
    const not = () => { if (toks[p] && toks[p].t === 'not') { p++; return { op: 'not', e: not() }; } return atom(); };
    const atom = () => {
      if (toks[p] && toks[p].t === '(') { p++; const e = or(); if (!toks[p] || toks[p].t !== ')') throw new Error('„)“ fehlt in der Bedingung'); p++; return e; }
      const a = toks[p++], c = toks[p++], b = toks[p++];
      if (!a || !c || c.t !== 'cmp' || !b) throw new Error('Vergleich wie A = \'x\' erwartet');
      return { op: 'cmp', c: c.v, a, b };
    };
    const e = or(); if (p < toks.length) throw new Error('Bedingung unvollständig');
    return e;
  }

  const key = row => JSON.stringify(row);
  function dedup(attrs, rows) { const seen = new Set(), out = []; rows.forEach(r => { const k = key(r); if (!seen.has(k)) { seen.add(k); out.push(r); } }); return { attrs, rows: out }; }
  function natJoin(L, Rr) {
    const common = L.attrs.filter(a => Rr.attrs.includes(a)), rOnly = Rr.attrs.filter(a => !common.includes(a));
    const attrs = [...L.attrs, ...rOnly], rows = [], lm = new Set(), rm = new Set();
    L.rows.forEach((l, li) => Rr.rows.forEach((r, ri) => {
      if (common.every(a => l[L.attrs.indexOf(a)] !== null && l[L.attrs.indexOf(a)] === r[Rr.attrs.indexOf(a)])) { rows.push([...l, ...rOnly.map(a => r[Rr.attrs.indexOf(a)])]); lm.add(li); rm.add(ri); }
    }));
    return { attrs, rows, lm, rm, common, rOnly };
  }
  function evaluate(e, db, trace) {
    let res, note = '';
    const T = x => evaluate(x, db, trace);
    switch (e.op) {
      case 'rel': {
        const r = db[e.name] || db[Object.keys(db).find(k => k.toLowerCase() === e.name.toLowerCase())];
        if (!r) throw new Error('Relation „' + e.name + '“ gibt es nicht (vorhanden: ' + Object.keys(db).join(', ') + ')');
        res = { attrs: r.attrs.slice(), rows: r.rows.map(x => x.slice()), q: e.name }; break;
      }
      case 'proj': {
        const r = T(e.e);
        e.attrs.forEach(a => { if (!r.attrs.includes(a)) throw new Error('π: Attribut „' + a + '“ fehlt (vorhanden: ' + r.attrs.join(', ') + ')'); });
        res = dedup(e.attrs.slice(), r.rows.map(x => e.attrs.map(a => x[r.attrs.indexOf(a)])));
        if (res.rows.length < r.rows.length) note = 'Duplikate entfernt (Relation = Menge).';
        break;
      }
      case 'sel': {
        const r = T(e.e);
        const val = (o, row) => o.t === 'lit' ? o.v : (r.attrs.includes(o.v) ? row[r.attrs.indexOf(o.v)] : o.v);
        const cmp = (x, y, c) => {
          if (x === null || y === null) return false;
          const nx = Number(x), ny = Number(y), num = !isNaN(nx) && !isNaN(ny) && x !== '' && y !== '';
          const a = num ? nx : x, b = num ? ny : y;
          return c === '=' ? a === b : c === '≠' ? a !== b : c === '<' ? a < b : c === '>' ? a > b : c === '≤' ? a <= b : a >= b;
        };
        const ev = (c, row) => c.op === 'or' ? ev(c.l, row) || ev(c.r, row) : c.op === 'and' ? ev(c.l, row) && ev(c.r, row) : c.op === 'not' ? !ev(c.e, row) : cmp(val(c.a, row), val(c.b, row), c.c);
        res = { attrs: r.attrs.slice(), rows: r.rows.filter(x => ev(e.cond, x)) }; break;
      }
      case 'ren': {
        const r = T(e.e); const attrs = r.attrs.slice();
        e.map.forEach(([nw, old]) => { const k = attrs.indexOf(old); if (k < 0) throw new Error('β: Attribut „' + old + '“ fehlt'); attrs[k] = nw; });
        res = { attrs, rows: r.rows }; break;
      }
      case 'cross': {
        const L = T(e.l), Rr = T(e.r);
        const clash = L.attrs.filter(a => Rr.attrs.includes(a));
        const lq = L.q || 'L', rq = Rr.q || 'R';
        const attrs = [...L.attrs.map(a => clash.includes(a) ? lq + '.' + a : a), ...Rr.attrs.map(a => clash.includes(a) ? rq + '.' + a : a)];
        res = dedup(attrs, L.rows.flatMap(l => Rr.rows.map(r => [...l, ...r])));
        if (clash.length) note = 'Gleichnamige Attribute (' + clash.join(', ') + ') mit Relationennamen unterschieden.';
        break;
      }
      case 'join': case 'ljoin': case 'rjoin': case 'fjoin': {
        const L = T(e.l), Rr = T(e.r), j = natJoin(L, Rr);
        const rows = j.rows.slice();
        if (e.op === 'ljoin' || e.op === 'fjoin') L.rows.forEach((l, li) => { if (!j.lm.has(li)) rows.push([...l, ...j.rOnly.map(() => null)]); });
        if (e.op === 'rjoin' || e.op === 'fjoin') Rr.rows.forEach((r, ri) => { if (!j.rm.has(ri)) rows.push([...L.attrs.map(a => Rr.attrs.includes(a) ? r[Rr.attrs.indexOf(a)] : null), ...j.rOnly.map(a => r[Rr.attrs.indexOf(a)])]); });
        res = dedup(j.attrs, rows);
        note = j.common.length ? 'Verbund über ' + j.common.join(', ') + '.' : 'Keine gemeinsamen Attribute → wie kartesisches Produkt.';
        if (e.op !== 'join') note += ' Partnerlose („dangling“) Tupel ' + (e.op === 'ljoin' ? 'links' : e.op === 'rjoin' ? 'rechts' : 'beider Seiten') + ' bleiben, mit null aufgefüllt.';
        break;
      }
      case 'union': case 'minus': case 'inter': {
        const L = T(e.l), Rr = T(e.r);
        const same = L.attrs.length === Rr.attrs.length && L.attrs.every(a => Rr.attrs.includes(a));
        if (same) {
          const rr = Rr.rows.map(r => L.attrs.map(a => r[Rr.attrs.indexOf(a)])), rk = new Set(rr.map(key)), lk = new Set(L.rows.map(key));
          res = e.op === 'union' ? dedup(L.attrs.slice(), [...L.rows, ...rr]) : e.op === 'minus' ? { attrs: L.attrs.slice(), rows: L.rows.filter(r => !rk.has(key(r))) } : { attrs: L.attrs.slice(), rows: L.rows.filter(r => rk.has(key(r))) };
          if (e.op === 'inter') note = 'r₁ ∩ r₂ = r₁ − (r₁ − r₂).';
        } else if (e.op === 'union') {
          const attrs = [...L.attrs, ...Rr.attrs.filter(a => !L.attrs.includes(a))];
          const pad = (X, r) => attrs.map(a => X.attrs.includes(a) ? r[X.attrs.indexOf(a)] : null);
          res = dedup(attrs, [...L.rows.map(r => pad(L, r)), ...Rr.rows.map(r => pad(Rr, r))]);
          note = 'Achtung: Schemata {' + L.attrs.join(',') + '} und {' + Rr.attrs.join(',') + '} sind streng genommen NICHT vereinigungsverträglich. Gemeint ist die Idee des äußeren Verbunds: fehlende Werte mit null auffüllen.';
        } else throw new Error((e.op === 'minus' ? 'Differenz' : 'Durchschnitt') + ' nur bei gleichen Attributmengen: {' + L.attrs.join(',') + '} vs. {' + Rr.attrs.join(',') + '}');
        break;
      }
      default: throw new Error('Unbekannte Operation');
    }
    if (trace && e.op !== 'rel') trace.push({ e, res, note });
    return res;
  }
  function show(e) {
    switch (e.op) {
      case 'rel': return e.name;
      case 'proj': return 'π[' + e.attrs.join(',') + '](' + show(e.e) + ')';
      case 'sel': return 'σ[' + e.src + '](' + show(e.e) + ')';
      case 'ren': return 'β[' + e.map.map(([a, b]) => a + '←' + b).join(',') + '](' + show(e.e) + ')';
      default: { const w = x => SYM[x.op] ? '(' + show(x) + ')' : show(x); return w(e.l) + ' ' + SYM[e.op] + ' ' + w(e.r); }
    }
  }
  function run(src, db) { const tr = []; const e = parse(src); const r = evaluate(e, db, tr); return { e, res: r, trace: tr }; }
  return { parse, evaluate, run, show };
})();

function raTable(r, opts = {}) {
  const fmtV = v => v === null ? '<span class="nullv">null</span>' : esc(v);
  const html = '<table class="t ra">' + (opts.cap ? '<caption>' + opts.cap + '</caption>' : '') + '<tr>' + r.attrs.map(a => '<th>' + esc(a) + '</th>').join('') + '</tr>' +
    (r.rows.length ? r.rows.map(x => '<tr>' + x.map(v => '<td>' + fmtV(v) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + r.attrs.length + '" class="muted">∅ (leere Relation)</td></tr>') + '</table>';
  return opts.str ? html : h('div', { class: 'tblwrap', html });
}
function raDbHTML(db) { return '<div class="ratabs">' + Object.entries(db).map(([n, r]) => raTable(r, { cap: n, str: true })).join('') + '</div>'; }

/* ---------- Übungstyp: Ergebnistupel ankreuzen ---------- */
function raRandom() {
  const pickV = (p, n) => p + rnd(1, n);
  for (let t = 0; t < 80; t++) {
    const R = { attrs: ['A', 'B', 'C'], rows: [] }, S = { attrs: ['C', 'D'], rows: [] };
    for (let i = 0; i < 4; i++) R.rows.push([pickV('a', 3), pickV('b', 2), pickV('c', 3)]);
    for (let i = 0; i < 3; i++) S.rows.push([pickV('c', 4), pickV('d', 2)]);
    const db = { R: { attrs: R.attrs, rows: [...new Map(R.rows.map(r => [r.join(), r])).values()] }, S: { attrs: S.attrs, rows: [...new Map(S.rows.map(r => [r.join(), r])).values()] } };
    const expr = pick(['R ⋈ S', 'π[A,C](R)', 'σ[B=\'b1\'](R)', 'R ⟕ S', 'R ⟖ S', 'π[C](R) − π[C](S)', 'π[C](R) ∪ π[C](S)', 'π[C](R) ∩ π[C](S)', 'π[A,D](σ[D≠\'d1\'](R ⋈ S))', 'π[B](R ⋈ S)', 'π[C](S) − π[C](R)']);
    const r = RA.run(expr, db).res;
    if (r.rows.length >= 1 && r.rows.length <= 6) return { db, expr };
  }
  return { db: RA_DB['0302'].rel, expr: 'R1 ⋈ R2' };
}
function raCandidates(res, db) {
  const k = r => JSON.stringify(r), have = new Set(res.rows.map(k));
  const dom = res.attrs.map((a, i) => { const vals = new Set(res.rows.map(r => r[i])); Object.values(db).forEach(t => { const j = t.attrs.indexOf(a.replace(/^.*\./, '')); if (j >= 0) t.rows.forEach(r => vals.add(r[j])); }); return [...vals]; });
  const out = new Map();
  const base = res.rows.length ? res.rows : [res.attrs.map((a, i) => dom[i][0] ?? null)];
  for (let t = 0; t < 60 && out.size < Math.max(2, Math.min(4, 7 - res.rows.length)); t++) {
    const r = pick(base).slice(); const i = rnd(0, r.length - 1);
    const opts = dom[i].filter(v => v !== r[i]).concat(Math.random() < .2 ? [null] : []);
    if (!opts.length) continue;
    r[i] = pick(opts);
    if (!have.has(k(r))) out.set(k(r), r);
  }
  return shuffle(res.rows.map(r => ({ r, ok: true })).concat([...out.values()].map(r => ({ r, ok: false }))));
}
ENGINES.rapick = function (x) {
  const wrap = h('div');
  let inst, cands, on;
  function build() {
    inst = x.db === 'random' ? raRandom() : { db: RA_DB[x.db].rel, expr: x.expr };
    const res = RA.run(inst.expr, inst.db).res;
    inst.res = res; cands = raCandidates(res, inst.db); on = new Set();
    wrap.innerHTML = '';
    wrap.appendChild(h('div', { class: 'qtext', html: raDbHTML(inst.db) }));
    wrap.appendChild(h('div', { class: 'raexpr' }, inst.expr));
    wrap.appendChild(h('p', { class: 'small muted' }, 'Ergebnisschema: (' + res.attrs.join(', ') + ') · Kreuze alle Tupel an, die im Ergebnis stehen' + (res.rows.length ? '.' : ' – oder keins, wenn das Ergebnis leer ist.')));
    const tb = h('div', { class: 'tblwrap' });
    const tbl = h('table', { class: 't ra pick' }, h('tr', null, h('th', null, ''), res.attrs.map(a => h('th', null, a))));
    cands.forEach((c, i) => {
      const cb = h('input', { type: 'checkbox', 'aria-label': 'Tupel ' + c.r.join(', ') });
      cb.addEventListener('change', () => { cb.checked ? on.add(i) : on.delete(i); tr.classList.toggle('on', cb.checked); });
      const tr = h('tr', { onclick: e => { if (e.target !== cb) { cb.checked = !cb.checked; cb.dispatchEvent(new Event('change')); } } }, h('td', null, cb), c.r.map(v => h('td', { html: v === null ? '<span class="nullv">null</span>' : esc(v) })));
      c.tr = tr; c.cb = cb; tbl.appendChild(tr);
    });
    tb.appendChild(tbl); wrap.appendChild(tb);
    if (x.db === 'random') wrap.appendChild(h('button', { type: 'button', class: 'btn sm ghost', onclick: build }, '↻ neue Tabellen'));
  }
  build();
  const sol = () => { const tr = []; RA.evaluate(RA.parse(inst.expr), inst.db, tr); return '<div class="small">' + tr.map(t => '<p><b>' + esc(RA.show(t.e)) + '</b>' + (t.note ? ' · <span class="muted">' + esc(t.note) + '</span>' : '') + '</p>' + raTable(t.res, { str: true })).join('') + '</div>'; };
  return {
    el: wrap,
    reset() { on.clear(); cands.forEach(c => { c.cb.checked = false; c.tr.classList.remove('on', 'ok', 'bad'); }); },
    check() {
      let ok = 0;
      cands.forEach((c, i) => { const r = on.has(i) === c.ok; c.tr.classList.toggle('ok', r && c.ok); c.tr.classList.toggle('bad', !r); ok += r ? 1 : 0; });
      return { q: ok === cands.length ? 1 : 0, msg: ok + ' von ' + cands.length + ' Zeilen richtig entschieden.', more: sol() };
    },
    reveal() { cands.forEach((c, i) => { c.cb.checked = c.ok; c.ok ? on.add(i) : on.delete(i); c.tr.classList.toggle('on', c.ok); c.tr.classList.toggle('ok', c.ok); c.tr.classList.remove('bad'); }); return sol(); }
  };
};

/* ---------- Labor ---------- */
const RA_PRESETS = {
  '0302': ['R1 × R2', 'R1 ⋈ R2', 'R1 ⟕ R2', 'R1 ⟖ R2', 'R1 ⋈ R1', 'π[B](R1 ⋈ σ[F=f1 ∨ F=f4](R2 ⋈ R3))', '(R2 ⋈ R3) ∪ (R2 − π[C,D,E](R2 ⋈ R3))', 'R2 ⟕ R3', '(R1 ⋈ R3) ∪ (R1 − π[A,B,C](R1 ⋈ R3))', 'R1 ⟕ R3', 'π[C](R1) ∩ π[C](R2)', 'π[C](R1) − (π[C](R1) − π[C](R2))'],
  wein: ['σ[Jahrgang>2000](WEINE)', 'π[Region](ERZEUGER)', 'WEINE ⋈ ERZEUGER', 'π[Name,Farbe,Weingut](σ[Jahrgang>2000](WEINE) ⋈ σ[Region=Kalifornien](ERZEUGER))', 'ERZEUGER ⟕ WEINE', 'π[Weingut](ERZEUGER) − π[Weingut](WEINE)', 'π[Weingut](WEINE) − π[Weingut](σ[Jahrgang>J2](WEINE × β[J2←Jahrgang](π[Jahrgang](WEINE))))']
};
route(/^\/sim\/ra$/, main => {
  simIntro(main, 'Relationenalgebra-Labor', 'Ausdruck eintippen (Symbole per Knopf), Ergebnis und **alle Zwischenergebnisse von innen nach außen** ansehen. Ω = {π, σ, ⋈, β, ∪, −} – alles andere (∩, ×, äußere Verbunde) lässt sich daraus ableiten.');
  let dbKey = '0302';
  const dbSel = h('select', null, Object.entries(RA_DB).map(([k, d]) => h('option', { value: k }, d.n)));
  const inp = h('textarea', { class: 'raexprin', rows: 2, spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'Ausdruck der Relationenalgebra' });
  const tabs = h('div'), presets = h('div', { class: 'row wrap' }), out = h('div', { 'aria-live': 'polite' });
  const keys = h('div', { class: 'row wrap symkeys' }, ['π[ ]( )', 'σ[ ]( )', 'β[ ← ]( )', '⋈', '×', '⟕', '⟖', '∪', '−', '∩', '∧', '∨', '≠'].map(k => h('button', { type: 'button', class: 'btn sm', onclick: () => {
    const t = k.replace(/ /g, ''), a = inp.selectionStart ?? inp.value.length;
    const ins = /[⋈×⟕⟖∪−∩∧∨]/.test(t) ? ' ' + t + ' ' : t;
    inp.value = inp.value.slice(0, a) + ins + inp.value.slice(inp.selectionEnd ?? a);
    const caret = a + (t.includes('[') ? t.indexOf('[') + 1 : ins.length);
    inp.focus(); inp.setSelectionRange(caret, caret); runIt();
  } }, k.replace(/ /g, ''))));
  function paintDb() {
    tabs.innerHTML = raDbHTML(RA_DB[dbKey].rel);
    presets.innerHTML = '';
    presets.appendChild(h('span', { class: 'small muted' }, 'Beispiele:'));
    RA_PRESETS[dbKey].forEach(p => presets.appendChild(h('button', { type: 'button', class: 'btn sm ghost mono', onclick: () => { inp.value = p; runIt(); } }, p.length > 46 ? p.slice(0, 44) + '…' : p)));
  }
  let tmr;
  function runIt() {
    clearTimeout(tmr);
    tmr = setTimeout(() => {
      out.innerHTML = '';
      if (!inp.value.trim()) return;
      try {
        const r = RA.run(inp.value, RA_DB[dbKey].rel);
        out.appendChild(h('div', { class: 'sechead' }, 'Ergebnis · ' + r.res.rows.length + ' Tupel'));
        out.appendChild(raTable(r.res));
        if (r.trace.length > 1) {
          const d = h('details', { class: 'card', open: true }, h('summary', { style: { cursor: 'pointer', fontWeight: 600 } }, 'Zwischenergebnisse (' + r.trace.length + ' Schritte, von innen nach außen)'));
          r.trace.forEach((t, i) => d.appendChild(h('div', { class: 'rastep' }, h('div', { class: 'mono small' }, (i + 1) + '. ' + RA.show(t.e)), t.note ? h('div', { class: 'small muted' }, t.note) : null, raTable(t.res))));
          out.appendChild(d);
        } else if (r.trace[0] && r.trace[0].note) out.appendChild(h('p', { class: 'small muted' }, r.trace[0].note));
      } catch (e) { out.appendChild(h('div', { class: 'fb bad' }, h('p', null, e.message))); }
    }, 180);
  }
  inp.addEventListener('input', runIt);
  dbSel.addEventListener('change', () => { dbKey = dbSel.value; inp.value = RA_PRESETS[dbKey][1]; paintDb(); runIt(); });
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } }, h('div', { class: 'ctrl' }, h('label', null, 'Datenbank', dbSel)), tabs));
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, inp, keys, presets, h('p', { class: 'small muted', html: fmt('ASCII geht auch: `pi_B(R1 join sigma_F=f1 or F=f4(R2 join R3))`, `x` für ×, `union`, `minus`, `intersect`, `ljoin`, `rjoin`. Werte ohne Anführungszeichen sind erlaubt, wenn sie kein Attributname sind.') })));
  main.appendChild(out);
  paintDb(); inp.value = RA_PRESETS[dbKey][5]; runIt();
  main.appendChild(safeBox([
    '**σ** wählt **Zeilen** (Tupel) nach Bedingung · **π** wählt **Spalten** und **entfernt Duplikate**.',
    '**⋈** natürlicher Verbund: verschmilzt Tupel mit **gleichen Werten in gleichnamigen Attributen**; ohne gemeinsame Attribute = **×**.',
    '**∪, −, ∩** nur bei **gleicher Attributmenge** (vereinigungsverträglich). ∩ = r₁ − (r₁ − r₂).',
    '**⟕** linker äußerer Verbund: R ⟕ S = (R ⋈ S) ∪ ((R − π_R(R ⋈ S)) × {(null, …)}) – partnerlose Tupel bleiben.',
    'Rechenweg in der Klausur: **von innen nach außen**, Zwischentabellen hinschreiben, Schema über jede Tabelle.'
  ]));
  main.appendChild(simExLinks(SIMS.find(z => z.id === 'ra').ex));
});
