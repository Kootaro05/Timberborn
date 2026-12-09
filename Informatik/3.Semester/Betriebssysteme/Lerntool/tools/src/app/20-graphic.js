/* =====================================================================
   20-graphic.js · Interaktive SVG-Grafiken aus Daten
   Dieselbe Grafik dient zwei Zwecken:
     mode 'learn' → Bausteine antippen, Erklärung erscheint darunter
     mode 'slots' → Knoten mit `ans` werden zu Ablagefeldern (Diagramm-Baukasten)
   Knoten: {id,x,y,w,h,t,k,tip,ans}  oder Kreis {id,cx,cy,r,t,ty,k,tip,ans}
   Linien: {d,a:'e'|'s'|'b',c:'dash ind red grn thick'} · Texte: {x,y,t,c,a}
   ===================================================================== */
const SVGNS = 'http://www.w3.org/2000/svg';
let gfxSeq = 0;
function s(tag, attrs, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
  kids.flat().forEach(k => k && el.appendChild(typeof k === 'string' ? document.createTextNode(k) : k));
  return el;
}
function wrapText(text, maxChars) {
  const out = [];
  String(text).split('\n').forEach(par => {
    let line = '';
    par.split(' ').forEach(w => {
      if (!line) line = w;
      else if ((line + ' ' + w).length <= maxChars) line += ' ' + w;
      else { out.push(line); line = w; }
    });
    out.push(line);
  });
  return out;
}
function textBlock(lines, cx, cy, cls, lh = 16) {
  const t = s('text', { 'text-anchor': 'middle', class: cls || '' });
  const y0 = cy - (lines.length - 1) * lh / 2 + 4.5;
  lines.forEach((ln, i) => t.appendChild(s('tspan', { x: cx, y: y0 + i * lh }, ln)));
  return t;
}
function nodeBox(n) {
  if (n.r) return { cx: n.cx, cy: n.ty != null ? n.ty : n.cy, w: n.r * 1.6 };
  return { cx: n.x + n.w / 2, cy: n.y + n.h / 2, w: n.w };
}

function renderGraphic(gid, opts = {}) {
  const g = DATA.g[gid];
  if (!g) return h('div', { class: 'warn' }, 'Grafik fehlt: ' + gid);
  const mode = opts.mode || 'learn';
  const uid = 'm' + (++gfxSeq);
  const svg = s('svg', { viewBox: '0 0 ' + g.w + ' ' + g.h, class: 'gfx', role: 'img', 'aria-label': g.title || 'Diagramm' });
  svg.style.setProperty('--gw', Math.max(g.w, 640) + 'px'); // Breite in der Vergrößerung
  svg.style.maxWidth = Math.round(Math.max(g.w * 1.35, 520)) + 'px'; // kleine Grafiken nicht riesig aufblasen
  const defs = s('defs');
  defs.appendChild(s('marker', { id: uid, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z' })));
  svg.appendChild(defs);
  const slots = {};
  // Felder von oben links nach unten rechts nummerieren (Nummer steht im leeren Feld und in der Feldliste)
  const slotNodes = mode === 'slots' ? (g.nodes || []).filter(n => n.ans) : [];
  const yOf = n => n.r ? n.cy : n.y + n.h / 2, xOf = n => n.r ? n.cx : n.x + n.w / 2;
  slotNodes.sort((a, b) => Math.abs(yOf(a) - yOf(b)) > 18 ? yOf(a) - yOf(b) : xOf(a) - xOf(b));
  const slotNo = id => slotNodes.findIndex(n => n.id === id) + 1;
  const info = h('div', { class: 'ginfo', 'aria-live': 'polite' });

  // Gruppen zuerst (liegen hinten), dann Linien, dann Knoten
  const groups = (g.nodes || []).filter(n => n.k === 'group');
  const others = (g.nodes || []).filter(n => n.k !== 'group');
  const drawNode = n => {
    const isSlot = mode === 'slots' && n.ans;
    const gEl = s('g', { class: isSlot ? 'slot' : 'n ' + (n.k || '') + (n.tip && mode === 'learn' ? ' tip' : '') });
    if (n.r) gEl.appendChild(s('circle', { cx: n.cx, cy: n.cy, r: n.r }));
    else if (n.sh === 'dia') {
      const cx = n.x + n.w / 2, cy = n.y + n.h / 2, pts = (d) => [cx + ',' + (n.y + d), (n.x + n.w - d * 1.8) + ',' + cy, cx + ',' + (n.y + n.h - d), (n.x + d * 1.8) + ',' + cy].join(' ');
      gEl.appendChild(s('polygon', { points: pts(0) }));
      if (n.dbl) gEl.appendChild(s('polygon', { points: pts(5), class: 'inner' }));
    } else if (n.sh === 'ell') gEl.appendChild(s('ellipse', { cx: n.x + n.w / 2, cy: n.y + n.h / 2, rx: n.w / 2, ry: n.h / 2 }));
    else {
      gEl.appendChild(s('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: n.k === 'label' ? 11 : n.sh === 'ent' ? 2 : 9 }));
      if (n.dbl) gEl.appendChild(s('rect', { x: n.x + 4, y: n.y + 4, width: n.w - 8, height: n.h - 8, rx: 1, class: 'inner' }));
    }
    const b = nodeBox(n);
    const maxC = Math.max(5, Math.floor(((n.sh === 'dia' ? b.w * 0.62 : b.w) - 14) / 7));
    if (isSlot) {
      gEl.setAttribute('data-drop', n.id);
      const ph = textBlock([String(slotNo(n.id))], b.cx, b.cy, 'ph');
      gEl.appendChild(ph);
      slots[n.id] = { g: gEl, node: n, text: ph, maxC };
    } else if (n.k === 'group') {
      const lines = String(n.t || '').split('\n');
      const t = s('text', { x: n.r ? n.cx : n.x + 10, y: n.r ? n.ty : n.y + 18, class: 'b', 'text-anchor': n.r ? 'middle' : 'start' });
      t.textContent = lines[0];
      gEl.appendChild(t);
    } else {
      const lines = String(n.t || '').split('\n').flatMap(l => l.length > maxC ? wrapText(l, maxC) : [l]);
      gEl.appendChild(textBlock(lines, b.cx, b.cy, n.k === 'accent' ? 'b' : (n.fc || '')));
      if (n.ul) { const L = Math.max(...lines.map(l => l.length)) * 3.6; gEl.appendChild(s('line', { x1: b.cx - L, x2: b.cx + L, y1: b.cy + 9, y2: b.cy + 9, class: 'ul' + (n.ul === 'd' ? ' dash' : '') })); }
    }
    if (n.tip && mode === 'learn') {
      gEl.setAttribute('tabindex', '0'); gEl.setAttribute('role', 'button');
      gEl.setAttribute('aria-label', plain(n.t || n.id));
      const show = () => {
        $$('.sel', svg).forEach(x => x.classList.remove('sel'));
        gEl.classList.add('sel');
        info.innerHTML = '<b>' + esc(plain(n.t || '').replace(/\n/g, ' ')) + '</b> · ' + fmt(n.tip);
      };
      gEl.addEventListener('click', e => { e.stopPropagation(); show(); });
      gEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
    }
    svg.appendChild(gEl);
  };
  groups.forEach(drawNode);
  (g.lines || []).forEach(l => {
    const p = s('path', { d: l.d, class: 'ln ' + (l.c || '') });
    if (l.a === 'e' || l.a === 'b') p.setAttribute('marker-end', 'url(#' + uid + ')');
    if (l.a === 's' || l.a === 'b') p.setAttribute('marker-start', 'url(#' + uid + ')');
    svg.appendChild(p);
  });
  others.forEach(drawNode);
  (g.texts || []).forEach(t => {
    const el = s('text', { x: t.x, y: t.y, class: t.c || '', 'text-anchor': t.a || 'middle' });
    String(t.t).split('\n').forEach((ln, i) => el.appendChild(s('tspan', { x: t.x, dy: i ? 15 : 0 }, ln)));
    svg.appendChild(el);
  });

  function setSlot(id, text, state) {
    const sl = slots[id]; if (!sl) return;
    sl.text.remove();
    const b = nodeBox(sl.node);
    sl.text = text ? textBlock(wrapText(plain(text), sl.maxC), b.cx, b.cy, '', 15) : textBlock([String(slotNo(id))], b.cx, b.cy, 'ph');
    sl.g.appendChild(sl.text);
    sl.g.classList.toggle('filled', !!text);
    sl.g.classList.remove('ok', 'bad');
    if (state) sl.g.classList.add(state);
  }

  if (mode === 'learn') {
    const wrap = h('div', { class: 'gwrap' }, h('div', { class: 'ghint' }, (g.title ? g.title + ' · ' : '') + 'Baustein antippen für Erklärung'), svg, info);
    info.innerHTML = '<span class="muted small">' + esc(g.hint || 'Tippe auf ein Element der Grafik.') + '</span>';
    return zoomable(wrap);
  }
  return { svg, slots, setSlot, order: slotNodes.map(n => n.id), slotNo };
}

/* „Vergrößern“: die Grafik selbst (mit allen Funktionen) bildschirmfüllend zeigen.
   Normal passt sich jede Grafik der Breite an – kein seitliches Scrollen auf der Seite. */
function zoomable(wrap) {
  const btn = h('button', { type: 'button', class: 'gzoom', 'aria-label': 'Grafik vergrößern' }, '⤢ Vergrößern');
  const close = () => { wrap.classList.remove('full'); document.body.classList.remove('noscroll'); btn.textContent = '⤢ Vergrößern'; btn.setAttribute('aria-label', 'Grafik vergrößern'); document.removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') close(); };
  btn.addEventListener('click', () => {
    if (wrap.classList.contains('full')) { close(); return; }
    wrap.classList.add('full'); document.body.classList.add('noscroll'); btn.textContent = '✕ Schließen'; btn.setAttribute('aria-label', 'Vergrößerung schließen');
    document.addEventListener('keydown', esc_);
  });
  onLeave(close);
  wrap.prepend(btn);
  return wrap;
}
