/* =====================================================================
   41-btree-ui.js · B-Baum zeichnen (SVG), Ebenen-Notation, Simulator
   ===================================================================== */
const BT_CW = 28, BT_CH = 26, BT_GAP = 14, BT_LH = 70;

/* Ebenen-Notation → Baum (Kinder werden der Reihe nach zugeordnet) */
function levelsToTree(lv) {
  if (!lv || !lv.length) return { root: null, err: 'Noch nichts eingegeben.' };
  const pages = lv.map(l => l.map(k => ({ k: k.slice(), c: [] })));
  if (pages[0].length !== 1) return { root: null, err: 'Oberste Ebene muss genau eine Seite (die Wurzel) sein.' };
  for (let i = 0; i < pages.length; i++) {
    if (pages[i].some(p => !p.k.length || p.k.some(isNaN))) return { root: null, err: 'Ebene ' + (i + 1) + ': leere Seite oder keine Zahl.' };
    if (i === pages.length - 1) break;
    const need = pages[i].reduce((s, p) => s + p.k.length + 1, 0);
    if (need !== pages[i + 1].length) return { root: null, err: 'Ebene ' + (i + 2) + ': ' + need + ' Seiten nötig (jede Seite mit i Schlüsseln hat i + 1 Nachfolger), ' + pages[i + 1].length + ' angegeben.' };
    let c = 0; pages[i].forEach(p => { p.c = pages[i + 1].slice(c, c + p.k.length + 1); c += p.k.length + 1; });
  }
  return { root: pages[0][0], err: null };
}

function btSvg(root, hl = [], opts = {}) {
  const svg = s('svg', { class: 'gfx btree', role: 'img', 'aria-label': 'B-Baum ' + BT.str(root) });
  if (!root) { svg.setAttribute('viewBox', '0 0 200 40'); const t = s('text', { x: 100, y: 25, 'text-anchor': 'middle', class: 'sm' }); t.textContent = '(leerer Baum)'; svg.appendChild(t); return svg; }
  let cur = 10, depth = 0; const nodes = [];
  (function lay(n, d) {
    depth = Math.max(depth, d);
    const w = Math.max(1, n.k.length) * BT_CW;
    if (!n.c.length) { n._x = cur; cur += w + BT_GAP; }
    else { n.c.forEach(c => lay(c, d + 1)); const a = n.c[0], b = n.c[n.c.length - 1]; n._x = (a._x + a._w / 2 + b._x + b._w / 2) / 2 - w / 2; }
    n._w = w; n._y = 10 + d * BT_LH; nodes.push(n);
  })(root, 0);
  const minX = Math.min(...nodes.map(n => n._x)), shift = minX < 6 ? 6 - minX : 0;
  nodes.forEach(n => { n._x += shift; });
  const W = Math.max(cur + shift, ...nodes.map(n => n._x + n._w + 8)), H = 10 + depth * BT_LH + BT_CH + 10;
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.style.maxWidth = Math.max(220, W * (opts.scale || 1.15)) + 'px';
  nodes.forEach(n => n.c.forEach((c, i) => svg.appendChild(s('path', { class: 'ln', d: 'M' + (n._x + i * BT_CW) + ',' + (n._y + BT_CH) + ' L' + (c._x + c._w / 2) + ',' + c._y }))));
  nodes.forEach(n => {
    const g = s('g', { class: 'page' + (n.k.length === 0 ? ' empty' : '') });
    g.appendChild(s('rect', { x: n._x, y: n._y, width: n._w, height: BT_CH, rx: 5 }));
    n.k.forEach((k, i) => {
      if (i) g.appendChild(s('line', { x1: n._x + i * BT_CW, y1: n._y, x2: n._x + i * BT_CW, y2: n._y + BT_CH }));
      if (hl.includes(k)) g.appendChild(s('rect', { x: n._x + i * BT_CW + 2, y: n._y + 2, width: BT_CW - 4, height: BT_CH - 4, rx: 4, class: 'hlk' }));
      const t = s('text', { x: n._x + i * BT_CW + BT_CW / 2, y: n._y + 17.5, 'text-anchor': 'middle', class: 'mono' + (hl.includes(k) ? ' b' : '') }); t.textContent = k; g.appendChild(t);
    });
    svg.appendChild(g);
    delete n._x; delete n._y; delete n._w;
  });
  return svg;
}
function btSvgHTML(root, hl) { return '<div class="btwrap">' + btSvg(BT.clone(root || { k: [], c: [] }), hl).outerHTML + '</div>'; }
function btPreview(inp) {
  const box = h('div', { class: 'btprev' }, h('div', { class: 'small muted' }, 'Vorschau deiner Eingabe'));
  const pic = h('div', { class: 'btwrap' }), msg = h('div', { class: 'small' });
  box.append(pic, msg);
  const upd = () => {
    const r = levelsToTree(BT.parse(inp.value));
    pic.innerHTML = ''; msg.textContent = '';
    if (r.root) pic.appendChild(btSvg(r.root)); else msg.textContent = r.err;
  };
  inp.addEventListener('input', upd); upd();
  return box;
}

const BT_PRESETS = [
  { n: '07-01 a · 1, 2, …, 12 (m = 1)', m: 1, ops: '1 2 3 4 5 6 7 8 9 10 11 12' },
  { n: '07-01 b · 1, 12, 2, 11, … (m = 1)', m: 1, ops: '1 12 2 11 3 10 4 9 5 8 6 7' },
  { n: '07-01 c · 12, 3, 10, 5, … (m = 1)', m: 1, ops: '12 3 10 5 6 1 2 11 9 4 7 8' },
  { n: '07-02 a · Baum a, lösche 11, 12', m: 1, start: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ops: '-11 -12' },
  { n: '07-02 b · Baum b, lösche 10, 9', m: 1, start: [1, 12, 2, 11, 3, 10, 4, 9, 5, 8, 6, 7], ops: '-10 -9' },
  { n: '07-02 c · Baum c, lösche 6, 5', m: 1, start: [12, 3, 10, 5, 6, 1, 2, 11, 9, 4, 7, 8], ops: '-6 -5' },
  { n: 'Folie (m = 2) · Einfügen 16', m: 2, lv: '25 / 10 20 | 31 40 / 2 5 7 8 | 13 14 17 18 | 22 24 | 26 27 28 | 32 38 | 42 43', ops: '16' },
  { n: 'Folie (m = 2) · Löschen 22 (Ausgleichen)', m: 2, lv: '25 / 10 20 | 31 40 / 2 5 7 8 | 13 14 17 18 | 22 24 | 26 27 28 | 32 38 | 42 43', ops: '-22' },
  { n: 'Folie (m = 2) · Löschen 43 (Vereinigung)', m: 2, lv: '25 / 10 20 | 31 40 / 2 5 7 8 | 13 14 17 18 | 22 24 | 26 27 28 | 32 38 | 42 43', ops: '-43' },
  { n: 'Eigene Folge', m: 1, ops: '' }
];
function parseOps(str) {
  return String(str).trim().split(/[\s,;]+/).filter(Boolean).map(t => {
    const del = /^[-−d]/i.test(t), v = parseInt(t.replace(/^[+\-−di]/i, ''), 10);
    return isNaN(v) ? null : { del, v };
  }).filter(Boolean);
}

route(/^\/sim\/btree$/, main => {
  simIntro(main, 'B-Baum-Simulator', 'Ordnung **m**: jede Seite außer der Wurzel hat **m bis 2m** Schlüssel, bei i Schlüsseln **i + 1** Nachfolger, alle Blätter auf einer Ebene. Ops: Zahl = einfügen, **−Zahl** = löschen, z. B. `1 2 3 -2`.');
  let cfg = BT_PRESETS[0], steps = [], pos = 0, quiz = false, answered = {}, opsList = [], m = 1;
  const preset = h('select', null, BT_PRESETS.map((p, i) => h('option', { value: i }, p.n)));
  const mIn = h('select', null, [1, 2, 3].map(v => h('option', { value: v }, 'm = ' + v + ' (' + v + '…' + 2 * v + ' Schlüssel)')));
  const opsIn = h('input', { type: 'text', class: 'wide', value: cfg.ops, 'aria-label': 'Operationen', autocomplete: 'off', spellcheck: 'false' });
  const addIn = h('input', { type: 'number', style: { width: '80px' }, 'aria-label': 'Schlüssel' });
  const addOp = del => { const v = parseInt(addIn.value, 10); if (isNaN(v)) { addIn.focus(); return; } opsIn.value = (opsIn.value.trim() + ' ' + (del ? '-' : '') + v).trim(); addIn.value = ''; build(true); };
  preset.addEventListener('change', () => { cfg = BT_PRESETS[preset.value]; mIn.value = cfg.m; opsIn.value = cfg.ops; build(); });
  mIn.addEventListener('change', () => { cfg = { ...cfg, start: null, lv: null }; build(); });
  opsIn.addEventListener('change', () => build());
  const pic = h('div', { class: 'btwrap btbig' }), evt = h('div', { class: 'evt', 'aria-live': 'polite' }), askBox = h('div'), stat = h('div', { class: 'small muted mono' }), oplist = h('div', { class: 'refs' });
  const bPrev = h('button', { type: 'button', class: 'btn sm' }, '◀'), bNext = h('button', { type: 'button', class: 'btn sm primary' }, 'weiter ▶'), bFirst = h('button', { type: 'button', class: 'btn sm' }, '⏮'), bLast = h('button', { type: 'button', class: 'btn sm' }, '⏭'), bOp = h('button', { type: 'button', class: 'btn sm' }, 'nächste Op ⏩');
  const quizSeg = h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { quiz = false; paint(); } }, 'Zeigen'), h('button', { type: 'button', onclick: () => { quiz = true; pos = 0; answered = {}; paint(); } }, 'Abfragemodus'));
  bPrev.onclick = () => { pos = Math.max(0, pos - 1); paint(); };
  bNext.onclick = () => { pos = Math.min(steps.length - 1, pos + 1); paint(); };
  bFirst.onclick = () => { pos = 0; paint(); };
  bLast.onclick = () => { pos = steps.length - 1; paint(); };
  bOp.onclick = () => { let p = pos + 1; while (p < steps.length - 1 && steps[p].kind !== 'head') p++; pos = Math.min(p, steps.length - 1); if (quiz && steps[pos].kind === 'head') pos = Math.max(0, pos); paint(); };

  function build(toEnd) {
    m = +mIn.value;
    let t = null;
    if (cfg.lv && m === cfg.m) t = levelsToTree(BT.parse(cfg.lv)).root;
    else if (cfg.start && m === cfg.m) t = BT.build(cfg.start, m);
    opsList = parseOps(opsIn.value);
    steps = [{ t: t ? 'Ausgangsbaum.' : 'Leerer Baum. Gib Operationen ein oder wähle ein Beispiel.', kind: 'start', tree: t && BT.clone(t), hl: [] }];
    opsList.forEach((op, k) => {
      const before = t;
      steps.push({ t: (op.del ? 'Löschen ' : 'Einfügen ') + op.v, kind: 'head', tree: before && BT.clone(before), hl: [], op: k });
      const log = [];
      t = op.del ? BT.remove(t, op.v, m, log) : BT.insert(t, op.v, m, log);
      op.res = t; op.vars = op.del ? BT.removeVariants(before, op.v, m) : [t];
      log.forEach(l => steps.push({ ...l, op: k }));
    });
    pos = toEnd ? steps.length - 1 : 0; answered = {};
    paint();
  }
  function paint() {
    $$('button', quizSeg).forEach((b, i) => b.classList.toggle('on', i === (quiz ? 1 : 0)));
    const st = steps[pos];
    pic.innerHTML = ''; pic.appendChild(btSvg(st.tree && BT.clone(st.tree), st.hl));
    evt.innerHTML = ''; evt.append(h('span', { class: 'pill ' + ({ split: 'u', over: 'r', under: 'r', bal: 's', merge: 'u', del: 'n', ins: 's', head: 'n' }[st.kind] || '') }, { start: 'Start', head: 'Operation', ins: 'Einsortiert', over: 'Überlauf', split: 'Split', del: 'Gelöscht', under: 'Unterlauf', bal: 'Ausgleichen', merge: 'Vereinigung', info: 'Info' }[st.kind] || st.kind), ' ', st.t);
    oplist.innerHTML = '';
    opsList.forEach((op, k) => oplist.appendChild(h('span', { class: (st.op === k ? 'cur' : '') + (st.op > k || (st.op === k && st.kind !== 'head') ? ' h' : '') }, (op.del ? '−' : '+') + op.v)));
    const cur = steps[pos].op ?? -1;
    stat.textContent = 'Schritt ' + pos + '/' + (steps.length - 1) + ' · m = ' + m + ' · Notation: ' + BT.str(st.tree);
    askBox.innerHTML = '';
    const next = steps[pos + 1];
    const needAsk = quiz && st.kind === 'head' && !answered[st.op];
    bNext.disabled = pos >= steps.length - 1 || needAsk; bLast.disabled = quiz; bPrev.disabled = pos === 0; bFirst.disabled = pos === 0; bOp.disabled = needAsk || pos >= steps.length - 1;
    if (needAsk) {
      const op = opsList[st.op];
      const inp = h('input', { type: 'text', class: 'wide', placeholder: 'Ebenen mit / , Seiten mit | trennen, z. B. 4 / 2 | 6 8', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Baum nach der Operation' });
      const fb = h('div', { 'aria-live': 'polite' });
      const chk = () => {
        const lv = BT.parse(inp.value);
        if (op.vars.some(v => BT.sameLevels(lv, BT.levels(v)))) { answered[st.op] = true; toast('Richtig! Jetzt Schritt für Schritt ansehen.'); paint(); }
        else { fb.innerHTML = ''; fb.appendChild(h('div', { class: 'fb bad' }, h('p', { html: fmt(op.del ? 'Noch nicht. Blatt oder innere Seite? Bei Unterlauf: hat ein Nachbar **mehr als m** Schlüssel → Ausgleichen, sonst Vereinigung mit dem Vaterelement.' : 'Noch nicht. Läuft die Seite über (> 2m)? Dann: erste m bleiben, letzte m in neue Seite, das **mittlere** Element wandert nach oben – evtl. bis zur Wurzel.') }))); }
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') chk(); });
      askBox.appendChild(h('div', { class: 'fb info' }, h('h4', null, 'Wie sieht der Baum nach „' + (op.del ? 'Löschen ' : 'Einfügen ') + op.v + '“ aus?'),
        h('div', { class: 'field' }, inp), btPreview(inp),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn sm primary', onclick: chk }, 'Prüfen'), h('button', { type: 'button', class: 'btn sm', onclick: () => { answered[st.op] = true; paint(); } }, 'Lösung zeigen')), fb));
      setTimeout(() => inp.focus({ preventScroll: true }), 30);
    }
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } },
    h('div', { class: 'ctrl' }, h('label', null, 'Beispiel', preset), h('label', null, 'Ordnung', mIn)),
    h('div', { class: 'ctrl' }, h('label', { style: { flex: '1 1 260px' } }, 'Operationen', opsIn), h('label', null, 'Schlüssel', addIn), h('button', { type: 'button', class: 'btn sm', onclick: () => addOp(false) }, '+ einfügen'), h('button', { type: 'button', class: 'btn sm', onclick: () => addOp(true) }, '− löschen'))));
  main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, h('div', { class: 'row' }, quizSeg, h('span', { class: 'spacer' }), bFirst, bPrev, bNext, bOp, bLast), oplist, pic, evt, askBox, stat));
  build();
  main.appendChild(safeBox([
    '**Einfügen** immer in ein **Blatt**. Hat die Seite danach **2m + 1** Schlüssel → **Split**: erste m bleiben, letzte m in neue Seite, **mittleres Element in den Vater**. Kann sich bis zur Wurzel fortsetzen → **Baum wächst an der Wurzel**.',
    '**Löschen** im Blatt: direkt. In **innerer Seite**: durch das **nächstkleinere Element** (größtes im linken Teilbaum, liegt in einem Blatt) ersetzen.',
    '**Unterlauf** (< m): Nachbarseite hat **n > m** → **Ausgleichen** (Elemente beider Seiten + Vaterelement neu verteilen). Sonst **Vereinigung**: Seite + Nachbar + Vaterelement → eine Seite mit 2m Schlüsseln; leert sich die Wurzel → **Baum schrumpft an der Wurzel**.',
    'In der Klausur: **Baum nach jeder Anpassung der Seitenstruktur** zeichnen (jeder Split, jedes Ausgleichen, jede Vereinigung).'
  ]));
  main.appendChild(simExLinks(SIMS.find(z => z.id === 'btree').ex));
});
