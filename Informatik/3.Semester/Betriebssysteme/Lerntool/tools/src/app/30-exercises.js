/* =====================================================================
   30-exercises.js · Übungs-Engines
   order   – Ablauf-Sortierer (Drag & Drop / Pfeile)
   slots   – Diagramm-Baukasten (SVG-Felder) oder Zuordnungsliste
   buckets – Kategorien befüllen
   cloze   – Verben-/Lückentext-Trainer
   mc      – Einfach-/Mehrfachauswahl
   calc    – Rechenaufgaben (zufällig erzeugt, siehe GEN)
   tf      – Richtig/Falsch mit Korrektur
   bug     – Fehler finden (Zeilen antippen)
   build   – aus Bausteinen zusammensetzen (SQL, Ausdrücke, Befehle)
   free    – nur noch für Klausuraufgaben (Probeklausur-Bereich)
   Jede Engine liefert { el, check() → {q, msg}, reveal(), reset() }.
   ===================================================================== */
const ENGINES = {};
const GEN = {}; // Rechenaufgaben-Generatoren (40-sims.js)


/* ---------- Auflösung: was war falsch, was ist richtig, warum ----------
   Jede Engine liefert review() → { html, keys }. keys = Texte der falsch
   beantworteten Teile; damit sucht nachlesen() die passenden Klausur-Safe-
   Stichpunkte der Station heraus („Warum ist das richtig?“).
   Optionale Daten je Übung: why (Text oder Liste), bei mc why[i] je Option,
   bei pairs ein drittes Element p[2] als Erklärung, bei buckets why{Begriff}. */
const STOPW = new Set('der die das den dem des und oder ein eine einer eines einem einen mit von für auf ist sind wird werden wurde nicht auch nur bei aus als wie zum zur im in an zu es sie er wir ihr man kann können muss müssen dass wenn alle jede jeder jedes über unter nach vor durch sich hier dann noch schon sehr mehr beim vom hat haben eigene eigenen welche welcher welches was wer immer'.split(' '));
function words(t) { return String(t || '').replace(/<[^>]+>/g, ' ').replace(/\[\[|\]\]|\*\*|`/g, '').toLowerCase().split(/[^a-zäöüß0-9]+/).filter(w => w.length >= 3 && !STOPW.has(w)); }
function nachlesen(x, keys, max = 3) {
  const sts = [x.st, ...(x.also || [])].map(stationById).filter(Boolean);
  const need = [...new Set((keys || []).flatMap(words))];
  if (!need.length || !sts.length) return '';
  const cand = [];
  sts.forEach(st => [].concat(st.worum || [], st.safe || []).forEach(b => {
    const w = words(b); let sc = 0;
    need.forEach(n => { if (w.includes(n)) sc += n.length > 5 ? 1.5 : 1; else if (n.length > 5 && w.some(m => m.length > 5 && m.slice(0, 6) === n.slice(0, 6))) sc += 0.7; });
    if (sc >= 1.4) cand.push({ b, sc, st });
  }));
  cand.sort((a, b) => b.sc - a.sc);
  const top = cand.slice(0, max);
  if (!top.length) return '';
  return '<div class="nachlesen"><div class="lbl">Nachlesen · warum das so ist</div>' + ul(top.map(c => c.b)) +
    '<div class="small muted">Aus Station <a href="#/station/' + top[0].st.id + '">' + esc(top[0].st.title) + '</a></div></div>';
}
function whyHTML(x) {
  if (!x.why || (x.type === 'mc' && Array.isArray(x.why)) || (x.type === 'buckets' && !Array.isArray(x.why) && typeof x.why === 'object')) return '';
  return '<div class="why"><div class="lbl">Warum?</div>' + (Array.isArray(x.why) ? ul(x.why) : '<p>' + fmt(x.why) + '</p>') + '</div>';
}
const rvRow = (ok, html) => '<li class="' + (ok ? 'rok' : 'rbad') + '"><span class="rmark">' + (ok ? '✓' : '✗') + '</span><div>' + html + '</div></li>';
const rvList = rows => '<ul class="review">' + rows.filter(r => !r.ok).concat(rows.filter(r => r.ok)).map(r => rvRow(r.ok, r.html)).join('') + '</ul>';

/* ---------- Kontext einer Aufgabe: alles, was man zum Lösen sehen muss ----------
   ctx: gegebener Text/Tabelle (HTML/Markup) · fig: Grafik-ID(s) (Lernmodus, antippbar)
   figTree: B-Baum in Ebenen-Notation (nur Datenbanken-Tool)                          */
function exContext(x) {
  const parts = [];
  if (x.ctx) parts.push(h('div', { class: 'gegeben' }, h('div', { class: 'lbl' }, 'Gegeben'), h('div', { html: fmt(x.ctx) })));
  [].concat(x.fig || []).forEach(g => { if (DATA.g[g]) parts.push(renderGraphic(g)); });
  [].concat(x.figTree || []).forEach(t => {
    if (typeof levelsToTree !== 'function') return;
    const r = levelsToTree(BT.parse(t));
    if (r.root) parts.push(h('div', { class: 'btwrap gegeben' }, h('div', { class: 'lbl' }, 'Gegebener B-Baum'), btSvg(r.root)));
  });
  return parts.length ? h('div', { class: 'exctx' }, parts) : null;
}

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
    reveal() { order = [...Array(n).keys()]; paint(); $$('.sortitem', list).forEach(li => li.classList.add('ok')); },
    review() {
      const cur = $$('.sortitem', list).map(li => +li.dataset.i);
      const rows = x.items.map((it, i) => { const p = cur.indexOf(i); return { ok: p === i, html: '<b>Platz ' + (i + 1) + ':</b> ' + fmt(it) + (p !== i ? ' <span class="was">bei dir auf Platz ' + (p + 1) + '</span>' : '') }; });
      const bad = rows.filter(r => !r.ok);
      return { html: '<div class="rvhead">' + (bad.length ? 'Richtige Reihenfolge – ' + bad.length + ' Schritt' + (bad.length > 1 ? 'e standen' : ' stand') + ' falsch:' : 'Richtige Reihenfolge:') + '</div><ol class="review ord">' + rows.map(r => rvRow(r.ok, r.html)).join('') + '</ol>', keys: x.items.filter((_, i) => cur.indexOf(i) !== i) };
    }
  };
};

/* ---------- Diagramm-Baukasten / Zuordnungsliste ---------- */
ENGINES.slots = function (x) {
  let targets; // [{key, ans:[...], label}]
  let gfx = null;
  if (x.g) {
    gfx = renderGraphic(x.g, { mode: 'slots' });
    targets = Object.values(gfx.slots).map(sl => ({ key: sl.node.id, ans: [].concat(sl.node.ans), alt: sl.node.alt || [], where: sl.node.where || null, expl: sl.node.tip || '' }));
  } else {
    targets = x.pairs.map((p, i) => ({ key: 'p' + i, ans: [].concat(p[1]), label: p[0], alt: [], expl: p[2] || (Array.isArray(x.why) && x.why.length === x.pairs.length ? x.why[i] : '') }));
  }
  const toks = targets.map((t, i) => ({ id: 't' + i, text: t.ans[0] })).concat((x.extra || []).map((t, i) => ({ id: 'x' + i, text: t })));
  const pool = h('div', { class: 'pool', 'data-drop': 'pool', 'aria-label': 'Bausteine' });
  const place = {}; // targetKey -> tokId
  let sel = null, order = shuffle(toks.map(t => t.id));
  const tokById = id => toks.find(t => t.id === id);
  const where = id => Object.keys(place).find(k => place[k] === id);
  let rows = null, nums = null;
  if (gfx) nums = h('div', { class: 'slotnums', 'aria-label': 'Felder der Grafik' }, gfx.order.map(k => h('div', { class: 'slotrow' }, h('div', { class: 'lft' }, h('span', { class: 'fno' }, gfx.slotNo(k))), h('div', { class: 'dropbox', 'data-drop': k }))));
  if (!gfx) {
    rows = h('div', { class: 'slotlist' }, targets.map(t => h('div', { class: 'slotrow' }, h('div', { class: 'lft', html: fmt(t.label) }), h('div', { class: 'dropbox', 'data-drop': t.key }))));
  }
  function paint(marks) {
    pool.innerHTML = '';
    order.filter(id => !where(id)).forEach(id => { const el = tokenEl(id, tokById(id).text); if (id === sel) el.classList.add('sel'); pool.appendChild(el); });
    targets.forEach(t => {
      const tid = place[t.key], mark = marks ? marks[t.key] : null;
      if (gfx) gfx.setSlot(t.key, tid ? tokById(tid).text : null, mark);
      if (gfx || rows) {
        const box = $('[data-drop="' + t.key + '"]', gfx ? nums : rows);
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
  const el = h('div', null, gfx ? zoomable(h('div', { class: 'gwrap' }, gfx.svg)) : rows, nums, pool,
    h('p', { class: 'droptip' }, gfx ? 'Baustein antippen, dann ein Feld in der Grafik oder in der nummerierten Liste antippen (Ziehen geht auch). Antippen eines belegten Feldes legt zurück.' : 'Baustein ziehen – oder antippen und dann das Ziel antippen. Antippen eines belegten Ziels legt zurück.'));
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
    },
    review() {
      const rows = targets.map(t => {
        const tid = place[t.key], got = tid ? tokById(tid).text : null;
        const ok = !!got && t.ans.concat(t.alt).some(a => norm(a) === norm(got));
        const head = t.label ? '<b>' + fmt(t.label) + '</b> → ' + fmt(t.ans[0]) : (gfx ? '<span class="fno">' + gfx.slotNo(t.key) + '</span> ' : '') + '<b>' + fmt(t.ans[0]) + '</b>' + (t.where ? ' <span class="muted">(' + fmt(t.where) + ')</span>' : '');
        return { ok, key: t.ans[0] + ' ' + (t.label || '') + ' ' + t.expl, html: head + (ok ? '' : ' <span class="was">' + (got ? 'du: ' + fmt(got) : 'leer gelassen') + '</span>') + (t.expl ? '<div class="rexp">' + fmt(t.expl) + '</div>' : '') };
      });
      return { html: '<div class="rvhead">Auflösung – zuerst, was nicht stimmte:</div>' + rvList(rows), keys: rows.filter(r => !r.ok).map(r => r.key) };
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
    reveal() { toks.forEach(t => { at[t.id] = t.b; }); const m = {}; toks.forEach(t => { m[t.id] = 'ok'; }); paint(m); },
    review() {
      const W = x.why && !Array.isArray(x.why) && typeof x.why === 'object' ? x.why : {};
      const none = toks.every(t => at[t.id] == null);
      const bad = none ? [] : toks.filter(t => at[t.id] !== t.b);
      const rows = bad.map(t => ({ ok: false, html: '<b>' + fmt(t.text) + '</b> gehört zu <b>' + fmt(x.buckets[t.b].n) + '</b> <span class="was">' + (at[t.id] == null ? 'nicht zugeordnet' : 'du: ' + fmt(x.buckets[at[t.id]].n)) + '</span>' + (W[t.text] ? '<div class="rexp">' + fmt(W[t.text]) + '</div>' : '') }));
      const full = '<div class="rvgrid">' + x.buckets.map(b => '<div><b>' + fmt(b.n) + '</b>' + (b.why ? '<div class="rexp">' + fmt(b.why) + '</div>' : '') + ul(b.items) + '</div>').join('') + '</div>';
      return { html: (rows.length ? '<div class="rvhead">Falsch zugeordnet:</div>' + rvList(rows) : '') + '<div class="rvhead">Richtige Zuordnung:</div>' + full, keys: (none ? toks : bad).map(t => t.text + ' ' + x.buckets[t.b].n + ' ' + (W[t.text] || '')) };
    }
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
    reveal() { gaps.forEach((g, i) => { fill[g.key] = 't' + i; }); active = null; const m = {}; gaps.forEach(g => { m[g.key] = 'ok'; }); paint(m); },
    review() {
      let gi = 0; const keys = [];
      const rows = [].concat(x.text).map(p => {
        let ok = true;
        const html = p.replace(/\{\{([^}]+)\}\}/g, () => {
          const g = gaps[gi++], tid = fill[g.key], got = tid ? toks.find(t => t.id === tid).text : null;
          const r = !!got && g.acc.some(a => norm(a) === norm(got));
          if (!r) ok = false;
          return '<span class="rgap ' + (r ? 'ok' : 'bad') + '">' + esc(g.shown) + '</span>' + (r ? '' : '<span class="was">' + (got ? 'du: ' + esc(got) : 'leer') + '</span>');
        });
        if (!ok) keys.push(p.replace(/\{\{([^}|]+)[^}]*\}\}/g, '$1'));
        return { ok, html: fmt(html) };
      });
      return { html: '<div class="rvhead">Die Sätze richtig ergänzt:</div>' + rvList(rows), keys };
    }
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
    reveal() { on.clear(); correct.forEach(i => on.add(i)); const m = {}; correct.forEach(i => { m[i] = 'ok'; }); paint(m); },
    review(revealed) {
      const W = Array.isArray(x.why) && x.why.length === x.o.length ? x.why : null;
      const rows = x.o.map((o, i) => {
        const c = correct.includes(i), sel = on.has(i), ok = revealed || c === sel;
        const st = revealed ? (c ? 'richtig' : 'falsch') : c ? (sel ? 'richtig angekreuzt' : 'fehlt – hätte angekreuzt werden müssen') : (sel ? 'falsch angekreuzt' : 'zu Recht weggelassen');
        return { ok, c, html: fmt(o) + ' <span class="' + (c ? 'tagok' : 'tagno') + '">' + (c ? 'stimmt' : 'stimmt nicht') + '</span>' + (revealed ? '' : ' <span class="was">' + st + '</span>') + (W && W[i] ? '<div class="rexp">' + fmt(W[i]) + '</div>' : '') };
      });
      return { html: '<div class="rvhead">Jede Antwort einzeln:</div><ul class="review">' + rows.map(r => rvRow(r.ok, r.html)).join('') + '</ul>', keys: x.o.filter((_, i) => correct.includes(i)) };
    }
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
      const inp = h('input', { id: x.id + '_f' + i, inputmode: f.text ? 'text' : 'decimal', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', type: 'text', class: f.text ? 'wide' : null, placeholder: f.ph || null });
      row.appendChild(inp);
      let selEl = null;
      if (f.units) { selEl = h('select', { 'aria-label': 'Einheit' }, f.units.map(u => h('option', { value: u }, u))); row.appendChild(selEl); }
      else if (f.unit) row.appendChild(h('span', { class: 'muted mono small' }, f.unit));
      inputs.push({ row, inp, selEl, f });
      fields.appendChild(row);
    });
    wrap.appendChild(fields);
    if (inst.after) wrap.appendChild(inst.after(inputs));
    wrap.appendChild(h('button', { type: 'button', class: 'btn sm ghost', onclick: () => build() }, inst.again || '↻ neue Aufgabe'));
  }
  build();
  return {
    el: wrap,
    reset() { inputs.forEach(o => { o.inp.value = ''; o.row.classList.remove('ok', 'bad'); }); },
    check() {
      let ok = 0;
      inputs.forEach(o => {
        const v = o.f.text ? o.inp.value : parseNum(o.inp.value);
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

/* ---------- Richtig oder falsch? (mit Korrektur) ----------
   items: [{ s: 'Aussage', ok: true|false, fix: 'richtige Fassung' (bei falsch), why: 'Begründung' }]
   Bei ≥ 2 falschen Aussagen wählt man nach „Falsch“ zusätzlich die passende Korrektur. */
ENGINES.tf = function (x) {
  const items = x.items.map((it, i) => ({ ...it, i }));
  const order = shuffle(items.map(it => it.i));
  const falsy = items.filter(it => !it.ok && it.fix);
  const withFix = falsy.length >= 2;
  const ans = {}, fixAns = {};
  const fixOpts = {}; items.forEach(it => { if (!it.ok && it.fix && withFix) fixOpts[it.i] = shuffle(falsy.map(f => f.i)); });
  const list = h('div', { class: 'tflist' });
  function paint(marks) {
    list.innerHTML = '';
    order.forEach((i, pos) => {
      const it = items[i], a = ans[i], m = marks ? marks[i] : null;
      const row = h('div', { class: 'tfitem' + (m ? ' ' + m : '') }, h('div', { class: 'tfs' }, h('span', { class: 'tfn' }, pos + 1), h('span', { html: fmt(it.s) })));
      const bt = (v, l) => h('button', { type: 'button', class: 'tfb' + (a === v ? ' on' : ''), 'aria-pressed': a === v ? 'true' : 'false', onclick: () => { ans[i] = v; if (v) delete fixAns[i]; paint(); } }, l);
      row.appendChild(h('div', { class: 'tfbtns' }, bt(true, '✓ Richtig'), bt(false, '✗ Falsch')));
      if (a === false && withFix && !it.ok) {
        row.appendChild(h('div', { class: 'tffix' }, h('div', { class: 'lab' }, 'Richtig wäre:'), fixOpts[i].map(fi => h('button', { type: 'button', class: 'mcopt radio' + (fixAns[i] === fi ? ' on' : ''), onclick: () => { fixAns[i] = fi; paint(); } }, h('span', { class: 'box' }), h('span', { html: fmt(items[fi].fix) })))));
      } else if (a === false && withFix && it.ok) {
        // auch bei richtigen Aussagen die Korrekturen anbieten – sonst verrät das Fehlen die Lösung
        row.appendChild(h('div', { class: 'tffix' }, h('div', { class: 'lab' }, 'Richtig wäre:'), shuffle(falsy.map(f => f.i)).map(fi => h('button', { type: 'button', class: 'mcopt radio' + (fixAns[i] === fi ? ' on' : ''), onclick: () => { fixAns[i] = fi; paint(); } }, h('span', { class: 'box' }), h('span', { html: fmt(items[fi].fix) })))));
      }
      list.appendChild(row);
    });
  }
  const good = it => ans[it.i] === it.ok && (it.ok || !withFix || !it.fix || fixAns[it.i] === it.i);
  paint();
  return {
    el: h('div', null, h('p', { class: 'droptip' }, 'Jede Aussage bewerten.' + (withFix ? ' Bei „Falsch“ zusätzlich die passende Korrektur wählen.' : '')), list),
    reset() { for (const k in ans) delete ans[k]; for (const k in fixAns) delete fixAns[k]; paint(); },
    check() {
      const marks = {}; let ok = 0;
      items.forEach(it => { const r = good(it); marks[it.i] = r ? 'ok' : 'bad'; ok += r; });
      paint(marks);
      const open = items.filter(it => ans[it.i] == null).length;
      return { q: qOf(ok, items.length), msg: ok + ' von ' + items.length + ' Aussagen richtig bewertet' + (open ? ' (' + open + ' offen).' : '.') };
    },
    reveal() { items.forEach(it => { ans[it.i] = it.ok; if (!it.ok && withFix && it.fix) fixAns[it.i] = it.i; }); const m = {}; items.forEach(it => { m[it.i] = 'ok'; }); paint(m); },
    review(revealed) {
      const rows = order.map(i => items[i]).map(it => {
        const ok = revealed || good(it);
        const you = ans[it.i] == null ? 'nicht bewertet' : ans[it.i] === it.ok ? (it.ok || !withFix || !it.fix ? '' : 'Korrektur falsch gewählt') : 'du: ' + (ans[it.i] ? 'richtig' : 'falsch');
        return { ok, html: fmt(it.s) + ' <span class="' + (it.ok ? 'tagok' : 'tagno') + '">' + (it.ok ? 'stimmt' : 'stimmt nicht') + '</span>' + (!revealed && you ? ' <span class="was">' + you + '</span>' : '') +
          (!it.ok && it.fix ? '<div class="rfix">Richtig: ' + fmt(it.fix) + '</div>' : '') + (it.why ? '<div class="rexp">' + fmt(it.why) + '</div>' : '') };
      });
      return { html: '<div class="rvhead">Jede Aussage mit Begründung:</div>' + rvList(rows), keys: items.filter(it => !good(it)).map(it => it.s + ' ' + (it.fix || '')) };
    }
  };
};

/* ---------- Fehler finden ----------
   lines: Zeilen (SQL, Ablauf, Aussagen) · bad: { Zeilenindex: { fix, why } }
   Man tippt die fehlerhaften Zeilen an; die Auflösung zeigt Korrektur und Grund. */
ENGINES.bug = function (x) {
  const badIdx = Object.keys(x.bad).map(Number);
  const on = new Set();
  const code = x.code !== false;
  const list = h('div', { class: 'buglist' + (code ? ' code' : '') });
  function paint(marks) {
    list.innerHTML = '';
    x.lines.forEach((ln, i) => {
      const m = marks ? marks[i] : null;
      const b = h('button', { type: 'button', class: 'bugline' + (on.has(i) ? ' on' : '') + (m ? ' ' + m : ''), 'aria-pressed': on.has(i) ? 'true' : 'false', onclick: () => { on.has(i) ? on.delete(i) : on.add(i); paint(); } },
        h('span', { class: 'ln' }, i + 1), code ? h('code', null, ln) : h('span', { html: fmt(ln) }));
      list.appendChild(b);
      if (m && x.bad[i]) list.appendChild(h('div', { class: 'bugfix' }, h('b', null, 'Richtig: '), code ? h('code', null, x.bad[i].fix) : h('span', { html: fmt(x.bad[i].fix) })));
    });
  }
  paint();
  const n = badIdx.length;
  return {
    el: h('div', null, h('p', { class: 'droptip' }, 'Tippe ' + (n === 1 ? 'die fehlerhafte Zeile' : 'alle ' + n + ' fehlerhaften Zeilen') + ' an.'), list),
    reset() { on.clear(); paint(); },
    check() {
      const marks = {}; let hit = 0, wrong = 0;
      x.lines.forEach((_, i) => { const b = badIdx.includes(i); if (b && on.has(i)) { marks[i] = 'ok'; hit++; } else if (b) marks[i] = 'miss'; else if (on.has(i)) { marks[i] = 'bad'; wrong++; } });
      paint(marks);
      const q = hit === n && !wrong ? 1 : hit >= n - 1 && wrong <= 1 && n > 1 ? 0.5 : 0;
      return { q, msg: hit + ' von ' + n + ' Fehlern gefunden' + (wrong ? ', ' + wrong + ' korrekte Zeile' + (wrong > 1 ? 'n' : '') + ' fälschlich markiert.' : '.') };
    },
    reveal() { on.clear(); badIdx.forEach(i => on.add(i)); const m = {}; badIdx.forEach(i => { m[i] = 'ok'; }); paint(m); },
    review(revealed) {
      const rows = badIdx.map(i => ({ ok: revealed || on.has(i), html: '<b>Zeile ' + (i + 1) + ':</b> ' + (code ? '<code>' + esc(x.lines[i]) + '</code>' : fmt(x.lines[i])) + (revealed || on.has(i) ? '' : ' <span class="was">übersehen</span>') +
        '<div class="rfix">Richtig: ' + (code ? '<code>' + esc(x.bad[i].fix) + '</code>' : fmt(x.bad[i].fix)) + '</div>' + (x.bad[i].why ? '<div class="rexp">' + fmt(x.bad[i].why) + '</div>' : '') }));
      [...on].filter(i => !badIdx.includes(i)).forEach(i => rows.push({ ok: false, html: '<b>Zeile ' + (i + 1) + '</b> ist korrekt <span class="was">fälschlich markiert</span>' + (x.okwhy && x.okwhy[i] ? '<div class="rexp">' + fmt(x.okwhy[i]) + '</div>' : '') }));
      return { html: '<div class="rvhead">Die Fehler und ihre Korrektur:</div>' + rvList(rows), keys: badIdx.map(i => x.lines[i] + ' ' + (x.bad[i].why || '')) };
    }
  };
};

/* ---------- Aus Bausteinen zusammensetzen (SQL, Ausdrücke, Befehle) ----------
   sol: Bausteine in richtiger Reihenfolge · extra: Ablenker · alt: weitere korrekte Folgen */
ENGINES.build = function (x) {
  const toks = x.sol.map((t, i) => ({ id: 's' + i, text: t })).concat((x.extra || []).map((t, i) => ({ id: 'e' + i, text: t })));
  let seq = [], order = shuffle(toks.map(t => t.id));
  const txt = id => toks.find(t => t.id === id).text;
  const ansBox = h('div', { class: 'buildans' + (x.code === false ? '' : ' code'), 'data-drop': 'ans', 'aria-label': 'Deine Lösung' });
  const pool = h('div', { class: 'pool', 'data-drop': 'pool' });
  function paint(mark) {
    ansBox.innerHTML = '';
    if (!seq.length) ansBox.appendChild(h('span', { class: 'ph' }, 'Bausteine unten antippen …'));
    seq.forEach((id, p) => { const el = tokenEl(id, txt(id), 'btok'); if (mark && mark[p]) el.classList.add(mark[p]); ansBox.appendChild(el); });
    pool.innerHTML = '';
    order.filter(id => !seq.includes(id)).forEach(id => pool.appendChild(tokenEl(id, txt(id), 'btok')));
  }
  const sols = [x.sol].concat(x.alt || []).map(a => a.map(norm));
  const cur = () => seq.map(id => norm(txt(id)));
  const el = h('div', null, ansBox, pool, h('p', { class: 'droptip' }, 'Bausteine in der richtigen Reihenfolge antippen. Antippen in deiner Lösung nimmt einen Baustein wieder heraus. Nicht alle Bausteine werden gebraucht.'));
  dndScope(el, {
    drop(id, key) { seq = seq.filter(z => z !== id); if (key === 'ans') seq.push(id); paint(); },
    tapToken(id) { if (seq.includes(id)) seq = seq.filter(z => z !== id); else seq.push(id); paint(); },
    tapTarget() {}
  });
  paint();
  function best() { // Lösung mit der längsten Übereinstimmung von vorn
    const c = cur(); let bi = 0, bl = -1;
    sols.forEach((s, i) => { let l = 0; while (l < s.length && l < c.length && s[l] === c[l]) l++; if (l > bl) { bl = l; bi = i; } });
    return { s: sols[bi], l: bl, raw: [x.sol].concat(x.alt || [])[bi] };
  }
  return {
    el,
    reset() { seq = []; order = shuffle(order); paint(); },
    check() {
      const c = cur(), b = best();
      const ok = b.s.length === c.length && b.l === c.length;
      const mark = c.map((_, p) => p < b.l ? 'ok' : 'bad');
      paint(mark);
      return { q: ok ? 1 : 0, msg: ok ? 'Genau so.' : c.length ? 'Die ersten ' + b.l + ' Bausteine stimmen' + (b.l < c.length ? ', ab Baustein ' + (b.l + 1) + ' weicht es ab.' : ', es fehlt noch etwas.') : 'Noch keine Bausteine gewählt.' };
    },
    reveal() { seq = x.sol.map((_, i) => 's' + i); paint(Object.fromEntries(seq.map((_, p) => [p, 'ok']))); },
    review(revealed) {
      const b = best(), join = a => a.join(x.code === false ? ' ' : ' ').replace(/ ([,;)])/g, '$1').replace(/\( /g, '(');
      return { html: '<div class="rvhead">Richtige Lösung:</div><pre class="code sol">' + esc(join(x.sol)) + '</pre>' + (x.alt && x.alt.length ? '<p class="small muted">Ebenfalls richtig: ' + x.alt.map(a => '<code>' + esc(join(a)) + '</code>').join(' · ') + '</p>' : '') +
        (!revealed && seq.length ? '<div class="rvhead">Deine Lösung:</div><pre class="code">' + esc(join(seq.map(txt))) + '</pre>' : ''), keys: revealed ? [] : [x.title, x.prompt || ''] };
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
  const ctxEl = exContext(x);
  const frame = h('section', { class: 'exframe' },
    h('div', { class: 'exmeta' }, h('span', { class: 'pill n' }, TYPE_LABEL[x.type]), x.type === 'free' ? null : h('span', { class: 'lvltxt' }, lvlDots(x), LVL_LABEL[lvlOf(x)]),
      h('span', { class: 'spacer' }), statusMark(x.id)),
    h('h2', { html: fmt(x.title) }),
    x.prompt ? h('p', { class: 'prompt', html: fmt(x.prompt) }) : null,
    x.type === 'free' ? null : ctxEl, eng.el, actions, fb);
  if (x.type === 'free' && ctxEl) { const qt = eng.el.querySelector('.qtext'); qt ? qt.after(ctxEl) : eng.el.prepend(ctxEl); }

  const explain = (q, revealed) => {
    const rv = eng.review ? eng.review(revealed) : null;
    const nl = (q < 1 || revealed) && rv ? nachlesen(x, rv.keys.length ? rv.keys : [x.title, x.prompt || '']) : '';
    return { rv, extra: whyHTML(x) + nl };
  };
  const showFb = (q, msg, more) => {
    fb.innerHTML = '';
    const cls = q >= 1 ? 'ok' : q > 0 ? 'info' : 'bad';
    const { rv, extra } = explain(q, false);
    const body = (rv ? rv.html : '') + (more || '') + extra + (x.ex ? musterHTML(x.ex) : '');
    // richtig: kurze Begründung sofort, Details aufklappbar · falsch: alles offen
    fb.appendChild(h('div', { class: 'fb ' + cls }, h('h4', null, q >= 1 ? '✓ Richtig' : q > 0 ? '≈ Fast' : '✗ Noch nicht'), h('p', { html: fmt(msg) }),
      q >= 1 && whyHTML(x) ? h('div', { html: whyHTML(x) }) : null,
      body ? (q >= 1 ? h('details', { class: 'rvdet' }, h('summary', null, 'Ausführliche Auflösung'), h('div', { html: body })) : h('div', { html: body })) : null,
      q < 1 ? h('p', { class: 'small muted', style: { margin: '10px 0 0' } }, 'Tipp: „Zurücksetzen“ und nochmal versuchen – die Aufgabe kommt außerdem unter „Fehler wiederholen“.') : null));
    setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 30);
  };
  if (eng.free) {
    const reveal = h('button', { type: 'button', class: 'btn primary' }, 'Musterlösung aufdecken');
    reveal.addEventListener('click', () => {
      reveal.remove();
      fb.appendChild(h('div', { class: 'musterl' }, h('div', { class: 'lbl' }, 'Musterlösung' + (x.pts ? ' · ' + x.pts + ' Pkt' : '')), h('div', { html: musterHTML(x.a) })));
      const kk = x.klausur && DATA.klausur.find(k => 'kA' + k.nr === x.id);
      if (kk && kk.rubric) { // Klausuraufgabe: nach Punkteraster selbst bewerten, wie in der Probeklausur
        const sc = new Set(), pts = () => Math.min(kk.pts, [...sc].reduce((a, i) => a + kk.rubric[i][1], 0));
        const badge = h('span', { class: 'ptsbadge' }, '0 / ' + kk.pts);
        fb.appendChild(h('div', { class: 'rubric' }, h('h4', null, 'Punkteraster – was hast du sinngemäß? ', badge), kk.rubric.map(([t, p], i) => {
          const cb = h('input', { type: 'checkbox' });
          cb.addEventListener('change', () => { cb.checked ? sc.add(i) : sc.delete(i); badge.textContent = fmtNum(pts(), 1) + ' / ' + kk.pts; });
          return h('label', null, cb, h('span', { html: fmt(t) }), h('span', { class: 'p' }, '+' + fmtNum(p, 1)));
        })));
        const fin = h('button', { type: 'button', class: 'btn primary', onclick: () => { const r = pts() / kk.pts; done(r >= 0.8 ? 1 : r >= 0.5 ? 0.5 : 0); fin.disabled = true; fin.textContent = 'Gespeichert: ' + fmtNum(pts(), 1) + ' / ' + kk.pts + ' Pkt'; } }, 'Bewertung speichern');
        fb.appendChild(h('div', { class: 'row', style: { marginTop: '10px' } }, fin));
        return;
      }
      const rate = h('div', { class: 'rate' }, h('span', { class: 'muted small', style: { alignSelf: 'center' } }, 'Wie gut saß es?'));
      [['Sitzt', 1, 'ok'], ['Teilweise', .5, ''], ['Nicht gewusst', 0, 'bad']].forEach(([l, q, c]) => rate.appendChild(h('button', {
        type: 'button', class: 'btn sm ' + c, onclick: () => { done(q); $$('button', rate).forEach(b => { b.disabled = true; }); if (opts.next) actions.appendChild(nextBtn()); }
      }, l)));
      fb.appendChild(rate);
    });
    actions.appendChild(reveal);
  } else {
    actions.appendChild(h('button', { type: 'button', class: 'btn primary', onclick: () => { const r = eng.check(); showFb(r.q, r.msg, r.more); done(r.q); if (opts.next && !$('.nextb', actions)) actions.appendChild(nextBtn()); } }, 'Prüfen'));
    actions.appendChild(h('button', { type: 'button', class: 'btn', onclick: () => { const more = eng.reveal(); const { rv, extra } = explain(0, true); fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb info' }, h('h4', null, 'Lösung mit Erklärung'), rv ? h('div', { html: rv.html }) : null, more ? h('div', { html: more }) : null, extra ? h('div', { html: extra }) : null, x.ex ? h('div', { html: musterHTML(x.ex) }) : null)); done(0); if (opts.next && !$('.nextb', actions)) actions.appendChild(nextBtn()); } }, 'Lösung zeigen'));
    actions.appendChild(h('button', { type: 'button', class: 'btn ghost', onclick: () => { eng.reset(); fb.innerHTML = ''; } }, 'Zurücksetzen'));
  }
  function nextBtn() { return h('button', { type: 'button', class: 'btn dark nextb', onclick: opts.next }, opts.nextLabel || 'Weiter →'); }
  frame._eng = eng;
  return frame;
}
