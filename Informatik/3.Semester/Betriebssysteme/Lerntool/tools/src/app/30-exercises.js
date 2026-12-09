/* =====================================================================
   30-exercises.js · Übungs-Engines
   order   – Ablauf-Sortierer (Drag & Drop / Pfeile)
   slots   – Diagramm-Baukasten (SVG-Felder) oder Zuordnungsliste
   buckets – Kategorien befüllen
   cloze   – Verben-/Lückentext-Trainer
   mc      – Einfach-/Mehrfachauswahl
   calc    – Rechenaufgaben (zufällig erzeugt, siehe GEN)
   free    – Freitext-Stichpunkte mit Musterlösung + Selbstbewertung
   Jede Engine liefert { el, check() → {q, msg}, reveal(), reset() }.
   ===================================================================== */
const ENGINES = {};
const GEN = {}; // Rechenaufgaben-Generatoren (40-sims.js)

function qOf(ok, total) { return ok === total ? 1 : ok / total >= 0.7 ? 0.5 : 0; }

/* ---------- Ablauf-Sortierer ---------- */
ENGINES.order = function (x) {
  const n = x.items.length;
  const list = h('ol', { class: 'sortlist', 'aria-label': 'Schritte, per Griff ziehen oder mit Pfeilen verschieben' });
  let order;
  function paint() {
    list.innerHTML = '';
    order.forEach((idx, pos) => list.appendChild(h('li', { class: 'sortitem', 'data-i': idx },
      h('span', { class: 'hdl', title: 'Ziehen', 'aria-hidden': 'true' }, '⋮⋮'),
      h('span', { class: 'no' }, pos + 1 + '.'),
      h('span', { class: 'tx', html: fmt(x.items[idx]) }),
      h('span', { class: 'mv' }, h('button', { type: 'button', 'data-d': 'up', 'aria-label': 'nach oben' }, '▲'), h('button', { type: 'button', 'data-d': 'down', 'aria-label': 'nach unten' }, '▼')))));
  }
  const renumber = () => $$('.sortitem', list).forEach((li, p) => { li.querySelector('.no').textContent = p + 1 + '.'; li.classList.remove('ok', 'bad'); });
  function reset() { order = shuffleNotSame([...Array(n).keys()], a => a.every((v, i) => v === i)); paint(); }
  reset();
  sortable(list, renumber);
  const el = h('div', null, list, h('p', { class: 'droptip' }, '⋮⋮ ziehen oder ▲▼ antippen'));
  return {
    el, reset,
    check() {
      let ok = 0;
      $$('.sortitem', list).forEach((li, p) => { const r = +li.dataset.i === p; li.classList.toggle('ok', r); li.classList.toggle('bad', !r); ok += r; });
      return { q: qOf(ok, n), msg: ok + ' von ' + n + ' Schritten an der richtigen Stelle.' };
    },
    reveal() { order = [...Array(n).keys()]; paint(); $$('.sortitem', list).forEach(li => li.classList.add('ok')); }
  };
};

/* ---------- Diagramm-Baukasten / Zuordnungsliste ---------- */
ENGINES.slots = function (x) {
  let targets; // [{key, ans:[...], label}]
  let gfx = null;
  if (x.g) {
    gfx = renderGraphic(x.g, { mode: 'slots' });
    targets = Object.values(gfx.slots).map(sl => ({ key: sl.node.id, ans: [].concat(sl.node.ans), alt: sl.node.alt || [] }));
  } else {
    targets = x.pairs.map((p, i) => ({ key: 'p' + i, ans: [].concat(p[1]), label: p[0], alt: [] }));
  }
  const toks = targets.map((t, i) => ({ id: 't' + i, text: t.ans[0] })).concat((x.extra || []).map((t, i) => ({ id: 'x' + i, text: t })));
  const pool = h('div', { class: 'pool', 'data-drop': 'pool', 'aria-label': 'Bausteine' });
  const place = {}; // targetKey -> tokId
  let sel = null, order = shuffle(toks.map(t => t.id));
  const tokById = id => toks.find(t => t.id === id);
  const where = id => Object.keys(place).find(k => place[k] === id);
  let rows = null;
  if (!gfx) {
    rows = h('div', { class: 'slotlist' }, targets.map(t => h('div', { class: 'slotrow' }, h('div', { class: 'lft', html: fmt(t.label) }), h('div', { class: 'dropbox', 'data-drop': t.key }))));
  }
  function paint(marks) {
    pool.innerHTML = '';
    order.filter(id => !where(id)).forEach(id => { const el = tokenEl(id, tokById(id).text); if (id === sel) el.classList.add('sel'); pool.appendChild(el); });
    targets.forEach(t => {
      const tid = place[t.key], mark = marks ? marks[t.key] : null;
      if (gfx) gfx.setSlot(t.key, tid ? tokById(tid).text : null, mark);
      else {
        const box = $('[data-drop="' + t.key + '"]', rows);
        box.innerHTML = ''; box.classList.remove('ok', 'bad'); if (mark) box.classList.add(mark);
        box.appendChild(tid ? tokenEl(tid, tokById(tid).text) : h('span', { class: 'ph' }, 'hier ablegen'));
      }
    });
  }
  function drop(id, key) {
    const from = where(id); if (from) delete place[from];
    if (key !== 'pool') { place[key] = id; }
    sel = null; paint();
  }
  const el = h('div', null, gfx ? h('div', { class: 'gwrap' }, gfx.svg) : rows, pool,
    h('p', { class: 'droptip' }, 'Baustein ziehen – oder antippen und dann das Ziel antippen. Antippen eines belegten Ziels legt zurück.'));
  dndScope(el, {
    drop,
    tapToken(id) {
      const w = where(id);
      if (w && sel && sel !== id) { drop(sel, w); return; } // markierter Baustein ersetzt den angetippten
      if (w) { drop(id, 'pool'); return; }
      sel = sel === id ? null : id; paint();
    },
    tapTarget(key) {
      if (key === 'pool') { sel = null; paint(); return; }
      if (sel) drop(sel, key);
      else if (place[key]) drop(place[key], 'pool');
    }
  });
  paint();
  return {
    el,
    reset() { for (const k in place) delete place[k]; sel = null; order = shuffle(toks.map(t => t.id)); paint(); },
    check() {
      let ok = 0; const marks = {};
      targets.forEach(t => {
        const tid = place[t.key];
        const r = tid && t.ans.concat(t.alt).some(a => norm(a) === norm(tokById(tid).text));
        marks[t.key] = r ? 'ok' : 'bad'; ok += r ? 1 : 0;
      });
      paint(marks);
      return { q: qOf(ok, targets.length), msg: ok + ' von ' + targets.length + ' Feldern richtig belegt.' };
    },
    reveal() {
      for (const k in place) delete place[k];
      targets.forEach((t, i) => { place[t.key] = 't' + i; });
      const marks = {}; targets.forEach(t => { marks[t.key] = 'ok'; }); paint(marks);
    }
  };
};

/* ---------- Zuordnen in Kategorien ---------- */
ENGINES.buckets = function (x) {
  const toks = []; x.buckets.forEach((b, bi) => b.items.forEach(it => toks.push({ id: 't' + toks.length, text: it, b: bi })));
  const at = {}; let sel = null, order = shuffle(toks.map(t => t.id));
  const pool = h('div', { class: 'pool', 'data-drop': 'pool' });
  const grid = h('div', { class: 'buckets' }, x.buckets.map((b, bi) => h('div', { class: 'bucket' }, h('h4', { html: fmt(b.n) }), h('div', { class: 'dropbox', 'data-drop': 'b' + bi }))));
  function paint(marks) {
    pool.innerHTML = ''; $$('.bucket .dropbox', grid).forEach(d => { d.innerHTML = ''; });
    order.forEach(id => {
      const t = toks.find(z => z.id === id), el = tokenEl(id, t.text);
      if (id === sel) el.classList.add('sel');
      if (marks && at[id] != null) el.classList.add(marks[id]);
      (at[id] == null ? pool : $('[data-drop="b' + at[id] + '"]', grid)).appendChild(el);
    });
  }
  function drop(id, key) { if (key === 'pool') delete at[id]; else at[id] = +key.slice(1); sel = null; paint(); }
  const el = h('div', null, grid, pool, h('p', { class: 'droptip' }, 'Ziehen oder antippen → Kategorie antippen. Antippen in einer Kategorie legt zurück.'));
  dndScope(el, {
    drop,
    tapToken(id) {
      if (at[id] != null && sel && sel !== id) { drop(sel, 'b' + at[id]); return; } // Antippen in der Kategorie legt den markierten dazu
      if (at[id] != null) { drop(id, 'pool'); return; }
      sel = sel === id ? null : id; paint();
    },
    tapTarget(key) { if (key !== 'pool' && sel) drop(sel, key); }
  });
  paint();
  return {
    el,
    reset() { for (const k in at) delete at[k]; sel = null; order = shuffle(order); paint(); },
    check() {
      let ok = 0; const marks = {};
      toks.forEach(t => { const r = at[t.id] === t.b; marks[t.id] = r ? 'ok' : 'bad'; ok += r; });
      paint(marks);
      const open = toks.filter(t => at[t.id] == null).length;
      return { q: qOf(ok, toks.length), msg: ok + ' von ' + toks.length + ' richtig zugeordnet' + (open ? ' (' + open + ' noch im Pool).' : '.') };
    },
    reveal() { toks.forEach(t => { at[t.id] = t.b; }); const m = {}; toks.forEach(t => { m[t.id] = 'ok'; }); paint(m); }
  };
};

/* ---------- Lückentext / Fachverben ---------- */
ENGINES.cloze = function (x) {
  const gaps = []; // {key, acc:[...], shown}
  const paras = [].concat(x.text).map(p => p.replace(/\{\{([^}]+)\}\}/g, (_, w) => {
    const acc = w.split('|'); const key = 'g' + gaps.length; gaps.push({ key, acc, shown: acc[0] });
    return '<span class="gap" data-drop="' + key + '" role="button" tabindex="0"></span>';
  }));
  const toks = gaps.map((g, i) => ({ id: 't' + i, text: g.shown })).concat((x.extra || []).map((w, i) => ({ id: 'x' + i, text: w })));
  const fill = {}; let active = null, order = shuffle(toks.map(t => t.id));
  const box = h('div', { class: 'cloze', html: paras.map(p => '<p>' + fmt(p) + '</p>').join('') });
  const pool = h('div', { class: 'pool', 'data-drop': 'pool' });
  const used = id => Object.values(fill).includes(id);
  function paint(marks) {
    $$('.gap', box).forEach(g => {
      const k = g.dataset.drop, tid = fill[k];
      g.textContent = tid ? toks.find(t => t.id === tid).text : '';
      g.className = 'gap' + (k === active ? ' act' : '') + (marks ? ' ' + marks[k] : '');
    });
    pool.innerHTML = '';
    order.filter(id => !used(id)).forEach(id => pool.appendChild(tokenEl(id, toks.find(t => t.id === id).text, 'vbtok')));
  }
  function put(id, key) {
    for (const k in fill) if (fill[k] === id) delete fill[k];
    if (key !== 'pool') fill[key] = id;
    const nextEmpty = gaps.find(g => !fill[g.key]);
    active = nextEmpty ? nextEmpty.key : null; paint();
  }
  const el = h('div', null, box, pool, h('p', { class: 'droptip' }, 'Wort antippen füllt die markierte Lücke · Lücke antippen wählt sie aus bzw. leert sie · Ziehen geht auch.'));
  dndScope(el, {
    drop: put,
    tapToken(id) { if (used(id)) return; const k = active || (gaps.find(g => !fill[g.key]) || {}).key; if (k) put(id, k); },
    tapTarget(key) {
      if (key === 'pool') return;
      if (fill[key]) { delete fill[key]; active = key; } else active = key;
      paint();
    }
  });
  box.addEventListener('keydown', e => { const g = e.target.closest('.gap'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.click(); } });
  active = gaps[0] && gaps[0].key; paint();
  return {
    el,
    reset() { for (const k in fill) delete fill[k]; active = gaps[0] && gaps[0].key; order = shuffle(order); paint(); },
    check() {
      let ok = 0; const marks = {};
      gaps.forEach(g => { const tid = fill[g.key]; const r = !!tid && g.acc.some(a => norm(a) === norm(toks.find(t => t.id === tid).text)); marks[g.key] = r ? 'ok' : 'bad'; ok += r; });
      active = null; paint(marks);
      return { q: qOf(ok, gaps.length), msg: ok + ' von ' + gaps.length + ' Lücken richtig.' };
    },
    reveal() { gaps.forEach((g, i) => { fill[g.key] = 't' + i; }); active = null; const m = {}; gaps.forEach(g => { m[g.key] = 'ok'; }); paint(m); }
  };
};

/* ---------- Auswahl ---------- */
ENGINES.mc = function (x) {
  const correct = [].concat(x.c);
  const multi = correct.length > 1 || x.multi;
  const idx = shuffle(x.o.map((_, i) => i));
  const on = new Set();
  const opts = h('div', { class: 'mcopts', role: multi ? 'group' : 'radiogroup' });
  function paint(marks) {
    opts.innerHTML = '';
    idx.forEach(i => {
      const b = h('button', { type: 'button', class: 'mcopt' + (multi ? '' : ' radio') + (on.has(i) ? ' on' : '') + (marks && marks[i] ? ' ' + marks[i] : ''), 'aria-pressed': on.has(i) ? 'true' : 'false' },
        h('span', { class: 'box' }), h('span', { html: fmt(x.o[i]) }));
      b.addEventListener('click', () => { if (multi) { on.has(i) ? on.delete(i) : on.add(i); } else { on.clear(); on.add(i); } paint(); });
      opts.appendChild(b);
    });
  }
  paint();
  return {
    el: h('div', null, multi ? h('p', { class: 'droptip' }, 'Mehrere Antworten möglich.') : null, opts),
    reset() { on.clear(); paint(); },
    check() {
      const marks = {}; let good = true;
      x.o.forEach((_, i) => { const c = correct.includes(i); if (c && on.has(i)) marks[i] = 'ok'; else if (c !== on.has(i)) { marks[i] = 'bad'; good = false; } else if (c) marks[i] = 'ok'; });
      paint(marks);
      return { q: good ? 1 : 0, msg: good ? 'Richtig.' : 'Nicht ganz – grün ist richtig, rot ist falsch gewählt oder fehlt.' };
    },
    reveal() { on.clear(); correct.forEach(i => on.add(i)); const m = {}; correct.forEach(i => { m[i] = 'ok'; }); paint(m); }
  };
};

/* ---------- Rechnen ---------- */
ENGINES.calc = function (x) {
  const wrap = h('div');
  let inst, inputs;
  function build() {
    inst = GEN[x.gen](x.args || {});
    inputs = [];
    wrap.innerHTML = '';
    wrap.appendChild(h('div', { class: 'qtext', html: fmt(inst.q) }));
    const fields = h('div', { class: 'fields' });
    inst.fields.forEach((f, i) => {
      const row = h('div', { class: 'field' }, h('label', { for: x.id + '_f' + i, html: fmt(f.l) }));
      const inp = h('input', { id: x.id + '_f' + i, inputmode: 'decimal', autocomplete: 'off', type: 'text' });
      row.appendChild(inp);
      let selEl = null;
      if (f.units) { selEl = h('select', { 'aria-label': 'Einheit' }, f.units.map(u => h('option', { value: u }, u))); row.appendChild(selEl); }
      else if (f.unit) row.appendChild(h('span', { class: 'muted mono small' }, f.unit));
      inputs.push({ row, inp, selEl, f });
      fields.appendChild(row);
    });
    wrap.appendChild(fields);
    wrap.appendChild(h('button', { type: 'button', class: 'btn sm ghost', onclick: () => build() }, '↻ andere Zahlen'));
  }
  build();
  return {
    el: wrap,
    reset() { inputs.forEach(o => { o.inp.value = ''; o.row.classList.remove('ok', 'bad'); }); },
    check() {
      let ok = 0;
      inputs.forEach(o => {
        const v = parseNum(o.inp.value);
        let r;
        if (o.f.chk) r = o.f.chk(v, o.selEl ? o.selEl.value : null);
        else { const tol = o.f.tol != null ? o.f.tol : Math.max(0.011, Math.abs(o.f.a) * 0.001); r = Math.abs(v - o.f.a) <= tol; }
        o.row.classList.toggle('ok', r); o.row.classList.toggle('bad', !r); ok += r ? 1 : 0;
      });
      return { q: ok === inputs.length ? 1 : 0, msg: ok + ' von ' + inputs.length + ' Werten richtig.', more: inst.sol };
    },
    reveal() {
      inputs.forEach(o => { o.inp.value = o.f.show != null ? o.f.show : String(o.f.a).replace('.', ','); if (o.selEl && o.f.unitA) o.selEl.value = o.f.unitA; o.row.classList.add('ok'); o.row.classList.remove('bad'); });
      return inst.sol;
    }
  };
};

/* ---------- Freitext ---------- */
ENGINES.free = function (x) {
  const ta = h('textarea', { class: 'ans', placeholder: 'Stichpunkte wie in der Antwortdatei: Fachbegriff + erklärender Halbsatz …', 'aria-label': 'Deine Antwort' });
  return { el: h('div', null, x.q ? h('div', { class: 'qtext', html: fmt(x.q) }) : null, ta), reset() { ta.value = ''; }, free: true };
};

/* ---------- Rahmen um jede Übung ---------- */
function boxDots(id) {
  const it = itemState(id), b = it ? it.box : 0;
  return h('span', { class: 'boxdots', title: 'Leitner-Fach ' + b + ' von 5' }, [1, 2, 3, 4, 5].map(i => h('i', { class: i <= b ? 'f' : '' })));
}
function musterHTML(a) { return Array.isArray(a) ? ul(a) : fmt(a); }

function exerciseView(x, opts = {}) {
  const eng = ENGINES[x.type](x);
  const st = stationById(x.st), teil = st && teilById(st.teil);
  const fb = h('div', { 'aria-live': 'polite' });
  let recorded = false;
  const done = q => { if (!recorded) { recorded = true; record(x.id, q); opts.onResult && opts.onResult(q); } };
  const actions = h('div', { class: 'exactions' });
  const frame = h('section', { class: 'exframe' },
    h('div', { class: 'exmeta' }, h('span', { class: 'pill n' }, TYPE_LABEL[x.type]), teil ? h('span', null, 'Teil ' + teil.nr) : null,
      st ? h('a', { href: '#/station/' + st.id, style: { color: 'inherit' } }, st.title) : null, h('span', { class: 'spacer' }), boxDots(x.id)),
    h('h2', { html: fmt(x.title) }),
    x.prompt ? h('p', { class: 'prompt', html: fmt(x.prompt) }) : null,
    eng.el, actions, fb);

  const showFb = (q, msg, more) => {
    fb.innerHTML = '';
    const cls = q >= 1 ? 'ok' : q > 0 ? 'info' : 'bad';
    fb.appendChild(h('div', { class: 'fb ' + cls }, h('h4', null, q >= 1 ? '✓ Richtig' : q > 0 ? '≈ Fast' : '✗ Noch nicht'), h('p', { html: fmt(msg) }),
      more ? h('div', { html: more }) : null, x.ex ? h('div', { html: musterHTML(x.ex) }) : null));
  };
  if (eng.free) {
    const reveal = h('button', { type: 'button', class: 'btn primary' }, 'Musterlösung aufdecken');
    reveal.addEventListener('click', () => {
      reveal.remove();
      fb.appendChild(h('div', { class: 'musterl' }, h('div', { class: 'lbl' }, 'Musterlösung' + (x.pts ? ' · ' + x.pts + ' Pkt' : '')), h('div', { html: musterHTML(x.a) })));
      const rate = h('div', { class: 'rate' }, h('span', { class: 'muted small', style: { alignSelf: 'center' } }, 'Wie gut saß es?'));
      [['Sitzt', 1, 'ok'], ['Teilweise', .5, ''], ['Nicht gewusst', 0, 'bad']].forEach(([l, q, c]) => rate.appendChild(h('button', {
        type: 'button', class: 'btn sm ' + c, onclick: () => { done(q); $$('button', rate).forEach(b => { b.disabled = true; }); if (opts.next) actions.appendChild(nextBtn()); }
      }, l)));
      fb.appendChild(rate);
    });
    actions.appendChild(reveal);
  } else {
    actions.appendChild(h('button', { type: 'button', class: 'btn primary', onclick: () => { const r = eng.check(); showFb(r.q, r.msg, r.more); done(r.q); if (opts.next && !$('.nextb', actions)) actions.appendChild(nextBtn()); } }, 'Prüfen'));
    actions.appendChild(h('button', { type: 'button', class: 'btn', onclick: () => { const more = eng.reveal(); fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb info' }, h('h4', null, 'Lösung'), more ? h('div', { html: more }) : null, x.ex ? h('div', { html: musterHTML(x.ex) }) : h('p', null, 'So sieht die richtige Lösung aus.'))); done(0); if (opts.next && !$('.nextb', actions)) actions.appendChild(nextBtn()); } }, 'Lösung zeigen'));
    actions.appendChild(h('button', { type: 'button', class: 'btn ghost', onclick: () => { eng.reset(); fb.innerHTML = ''; } }, 'Zurücksetzen'));
  }
  function nextBtn() { return h('button', { type: 'button', class: 'btn dark nextb', onclick: opts.next }, opts.nextLabel || 'Weiter →'); }
  frame._eng = eng;
  return frame;
}
