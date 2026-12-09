/* =====================================================================
   70-cards.js · Karteikarten (Umdrehen + Wischen, Leitner), „Paare finden“
   und die klickbare Lernlandkarte für das Dashboard
   Karten werden aus den vorhandenen Inhalten erzeugt:
     Begriff  – Klausur-Safe-Stichpunkte der Form „**Begriff**: Erklärung“
     Fachverb – Satz aus dem Fachverben-Kasten, Verb verdeckt
     Paar     – jede Zeile einer Zuordnungsübung
     Frage    – Freitextfragen inkl. Übung 1 und Klausur A1–A18
   ===================================================================== */
const CARD_KINDS = { begriff: 'Begriff', verb: 'Fachverb', paar: 'Paar', frage: 'Frage' };
let DECK = null;
function deck() {
  if (DECK) return DECK;
  DECK = [];
  const re = /^\*\*([^*]{3,60})\*\*\s*(?:\(([^)]{0,60})\))?\s*(?::|=|–)\s*(.{15,})$/;
  DATA.stations.forEach(s => {
    s.safe.forEach((b, i) => {
      const m = b.match(re);
      if (m && !/^[+−]/.test(m[1])) DECK.push({ id: 'kb:' + s.id + ':' + i, kind: 'begriff', st: s.id, teil: s.teil, front: fmt(m[1]) + (m[2] ? ' <span class="muted">(' + fmt(m[2]) + ')</span>' : ''), back: fmt(m[3]) });
    });
    (s.verben || []).forEach(([v, satz], i) => {
      if (!/\[\[/.test(satz)) return;
      DECK.push({ id: 'kv:' + s.id + ':' + i, kind: 'verb', st: s.id, teil: s.teil,
        front: fmt(satz.replace(/\[\[[^\]]+\]\]/g, '<span class="gapf">?</span>')) + '<div class="fhint">Welches Fachverb passt?</div>',
        back: '<div class="fbig"><span class="vb">' + esc(v) + '</span></div>' + fmt(satz) });
    });
  });
  Object.values(DATA.ex).forEach(x => {
    if (x.type === 'slots' && x.pairs) x.pairs.forEach((p, i) => DECK.push({ id: 'kp:' + x.id + ':' + i, kind: 'paar', st: x.st, teil: teilOfEx(x), front: fmt(p[0]) + '<div class="fhint">' + esc(plain(x.title)) + '</div>', back: fmt([].concat(p[1])[0]) }));
    if (x.type === 'free') DECK.push({ id: 'kf:' + x.id, kind: 'frage', st: x.st, teil: teilOfEx(x), front: fmt(x.q), back: musterHTML(x.a), long: true });
  });
  return DECK;
}
const cardById = id => deck().find(c => c.id === id);

/* ---------- Konfiguration ---------- */
const cardCfg = { teil: 'all', kinds: ['begriff', 'verb', 'paar', 'frage'], mode: 'due', n: 20 };
let CARDS = null;
function cardPool(cfg, st) {
  let cs = deck().filter(c => (st ? c.st === st : (cfg.teil === 'all' || c.teil === cfg.teil)) && cfg.kinds.includes(c.kind));
  if (st) return shuffle(cs).map(c => c.id);
  if (cfg.mode === 'all') return shuffle(cs).slice(0, cfg.n).map(c => c.id);
  const due = shuffle(cs.filter(c => isDue(itemState(c.id)))).sort((a, b) => itemState(a.id).box - itemState(b.id).box);
  const neu = shuffle(cs.filter(c => !itemState(c.id)));
  return due.concat(neu).slice(0, cfg.n).map(c => c.id);
}
function startCards(ids, title) { CARDS = { q: ids.slice(), done: [], title, total: ids.length, res: { 1: 0, 0.5: 0, 0: 0 } }; go('#/karten/run'); }

route(/^\/karten$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Karteikarten'));
  main.appendChild(h('h1', null, 'Karteikarten', h('span', { class: 'sub' }, 'umdrehen, wischen, wiederholen.')));
  main.appendChild(h('p', { class: 'tag' }, deck().length + ' Karten aus allen Stationen: Begriffe, Fachverben, Zuordnungen und Klausurfragen. Antippen dreht um, nach rechts wischen = gewusst, nach links = nochmal.'));
  const all = deck(), cnt = k => all.filter(c => c.kind === k).length;
  main.appendChild(h('div', { class: 'grid2', style: { marginTop: '20px' } }, ['begriff', 'verb', 'paar', 'frage'].map(k => {
    const cs = all.filter(c => c.kind === k), seen = cs.filter(c => itemState(c.id)).length, sitzt = cs.filter(c => (itemState(c.id) || {}).box >= 3).length;
    return h('div', { class: 'card kcard' }, h('div', { class: 'kico' }, { begriff: '📘', verb: '✍️', paar: '🔗', frage: '❓' }[k]),
      h('div', null, h('b', null, CARD_KINDS[k] + ' · ' + cnt(k)), h('div', { class: 'bar', style: { margin: '6px 0 4px' } }, h('i', { class: 's', style: { width: (sitzt / cs.length * 100) + '%' } }), h('i', { class: 'x', style: { width: ((seen - sitzt) / cs.length * 100) + '%' } })),
        h('div', { class: 'small muted' }, sitzt + ' sitzen · ' + seen + ' gesehen')));
  })));
  const card = h('div', { class: 'card cfg', style: { marginTop: '16px' } });
  const seg = (lab, key, opts) => {
    const g = h('div', { class: 'seg' });
    opts.forEach(([v, l]) => { const b = h('button', { type: 'button', class: cardCfg[key] === v ? 'on' : '' }, l); b.addEventListener('click', () => { cardCfg[key] = v; $$('button', g).forEach(z => z.classList.toggle('on', z === b)); upd(); }); g.appendChild(b); });
    return h('div', null, h('div', { class: 'lab' }, lab), g);
  };
  card.appendChild(seg('Auswahl', 'mode', [['due', 'Fällig & neu'], ['all', 'Zufällig']]));
  card.appendChild(seg('Thema', 'teil', [['all', 'Alles']].concat(DATA.teile.map(t => [t.id, 'Teil ' + t.nr]))));
  card.appendChild(seg('Stapelgröße', 'n', [[10, '10'], [20, '20'], [40, '40'], [999, 'alle']]));
  const kinds = h('div', { class: 'row' });
  Object.entries(CARD_KINDS).forEach(([k, l]) => { const cb = h('input', { type: 'checkbox', checked: cardCfg.kinds.includes(k) }); cb.addEventListener('change', () => { cardCfg.kinds = cb.checked ? cardCfg.kinds.concat(k) : cardCfg.kinds.filter(z => z !== k); upd(); }); kinds.appendChild(h('label', { class: 'pill', style: { cursor: 'pointer', padding: '5px 10px', fontSize: '12.5px' } }, cb, ' ', l)); });
  card.appendChild(h('div', null, h('div', { class: 'lab' }, 'Kartenarten'), kinds));
  const info = h('span', { class: 'small muted' }), start = h('button', { type: 'button', class: 'btn primary', onclick: () => { const ids = cardPool(cardCfg); if (ids.length) startCards(ids, 'Stapel'); } }, 'Stapel starten');
  function upd() { const n = cardPool(cardCfg).length; info.textContent = n ? n + ' Karten im Stapel' : 'Keine Karten – andere Auswahl treffen'; start.disabled = !n; }
  card.appendChild(h('div', { class: 'row' }, start, info)); upd();
  main.appendChild(card);
});
route(/^\/karten\/st\/([\w-]+)$/, (main, sid) => { const ids = cardPool({ ...cardCfg, kinds: Object.keys(CARD_KINDS) }, sid); if (!ids.length) { go('#/karten'); return; } startCards(ids, stationById(sid).title); });

route(/^\/karten\/run$/, main => {
  if (!CARDS) { go('#/karten'); return; }
  const C = CARDS;
  if (!C.q.length) {
    main.appendChild(h('p', { class: 'eyebrow' }, 'Karteikarten · ' + C.title));
    main.appendChild(h('h1', null, 'Stapel durch.'));
    main.appendChild(h('div', { class: 'grid3', style: { marginTop: '18px' } },
      h('div', { class: 'card' }, h('div', { class: 'stat', style: { color: 'var(--green)' } }, C.res[1]), h('div', { class: 'statlbl' }, 'gewusst')),
      h('div', { class: 'card' }, h('div', { class: 'stat', style: { color: 'var(--amber)' } }, C.res[0.5]), h('div', { class: 'statlbl' }, 'teilweise')),
      h('div', { class: 'card' }, h('div', { class: 'stat', style: { color: 'var(--red)' } }, C.res[0]), h('div', { class: 'statlbl' }, 'nochmal'))));
    main.appendChild(h('p', { class: 'small muted', style: { marginTop: '12px' } }, 'Nicht Gewusstes kommt laut Leitner-System bald wieder, Gewusstes erst in einigen Tagen.'));
    main.appendChild(h('div', { class: 'row', style: { marginTop: '16px' } }, h('a', { class: 'btn primary', href: '#/karten' }, 'Neuer Stapel'), h('a', { class: 'btn', href: '#/' }, 'Übersicht')));
    return;
  }
  const c = cardById(C.q[0]);
  const st = stationById(c.st);
  main.appendChild(h('div', { class: 'row' }, h('p', { class: 'eyebrow', style: { margin: 0 } }, 'Karteikarten · ' + C.title), h('span', { class: 'spacer' }), h('span', { class: 'mono small muted' }, C.done.length + ' / ' + C.total + (C.q.length + C.done.length > C.total ? ' (+' + (C.q.length + C.done.length - C.total) + ')' : ''))));
  main.appendChild(h('div', { class: 'bar', style: { margin: '6px 0 16px' } }, h('i', { class: 's', style: { width: (C.done.length / Math.max(C.total, C.done.length + C.q.length) * 100) + '%' } })));
  const front = h('div', { class: 'fface ffront' + (c.long ? ' long' : '') }, h('div', { class: 'fmeta' }, h('span', { class: 'pill n' }, CARD_KINDS[c.kind]), h('span', null, st ? st.title : '')), h('div', { class: 'ftext', html: c.front }), h('div', { class: 'ftap' }, 'antippen zum Umdrehen'));
  const back = h('div', { class: 'fface fback' + (c.long ? ' long' : '') }, h('div', { class: 'fmeta' }, h('span', { class: 'pill s' }, 'Antwort'), h('span', null, st ? st.title : '')), h('div', { class: 'ftext', html: c.back }));
  const flip = h('div', { class: 'fcard', role: 'button', tabindex: 0, 'aria-label': 'Karte umdrehen' }, front, back);
  const badgeOk = h('div', { class: 'swbadge ok' }, '✓ gewusst'), badgeNo = h('div', { class: 'swbadge no' }, '↺ nochmal');
  const swipe = h('div', { class: 'swipe' }, flip, badgeOk, badgeNo);
  const stage = h('div', { class: 'cardstage' }, swipe);
  main.appendChild(stage);
  const rate = q => {
    record(c.id, q); C.res[q]++;
    const id = C.q.shift();
    if (q < 1) C.q.splice(Math.min(C.q.length, q > 0 ? 6 : 3), 0, id); else C.done.push(id);
    if (q >= 1 && C.done.length > C.total) C.total = C.done.length;
    render();
  };
  const btns = h('div', { class: 'frate' },
    h('button', { type: 'button', class: 'btn bad', onclick: () => fly(-1, 0) }, '↺ Nochmal'),
    h('button', { type: 'button', class: 'btn', onclick: () => rate(0.5) }, '≈ Teilweise'),
    h('button', { type: 'button', class: 'btn ok', onclick: () => fly(1, 1) }, '✓ Gewusst'));
  main.appendChild(btns);
  main.appendChild(h('p', { class: 'small muted', style: { textAlign: 'center' } }, 'Tastatur: Leertaste umdrehen · → gewusst · ↓ teilweise · ← nochmal'));
  if (st) main.appendChild(h('p', { style: { textAlign: 'center' } }, h('a', { class: 'btn sm ghost', href: '#/station/' + st.id }, '↩ Station ansehen')));

  const doFlip = () => flip.classList.toggle('flip');
  function fly(dir, q) {
    swipe.style.transition = 'transform .25s ease, opacity .25s';
    swipe.style.transform = 'translateX(' + dir * 120 + '%) rotate(' + dir * 18 + 'deg)'; swipe.style.opacity = '0';
    setTimeout(() => rate(q), 220);
  }
  // Wischen mit Pointer-Events
  let d = null;
  swipe.addEventListener('pointerdown', e => { if (e.button > 0) return; d = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; swipe.style.transition = 'none'; });
  swipe.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { d.moved = true; try { swipe.setPointerCapture(e.pointerId); } catch (_) {} }
    if (!d.moved) return;
    swipe.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 20 + 'deg)';
    badgeOk.style.opacity = Math.max(0, Math.min(1, dx / 110)); badgeNo.style.opacity = Math.max(0, Math.min(1, -dx / 110));
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, moved = d.moved; d = null;
    if (!moved) return;
    swipe.dataset.dragged = '1'; setTimeout(() => { delete swipe.dataset.dragged; }, 50);
    if (dx > 100) fly(1, 1); else if (dx < -100) fly(-1, 0);
    else { swipe.style.transition = 'transform .2s'; swipe.style.transform = ''; badgeOk.style.opacity = 0; badgeNo.style.opacity = 0; }
  };
  swipe.addEventListener('pointerup', end); swipe.addEventListener('pointercancel', end);
  flip.addEventListener('click', () => { if (!swipe.dataset.dragged) doFlip(); });
  const key = e => {
    if (/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); doFlip(); }
    else if (e.key === 'ArrowRight') fly(1, 1); else if (e.key === 'ArrowLeft') fly(-1, 0); else if (e.key === 'ArrowDown') { e.preventDefault(); rate(0.5); }
  };
  document.addEventListener('keydown', key); onLeave(() => document.removeEventListener('keydown', key));
});

/* ---------- Paare finden (antippen) ---------- */
const paareCfg = { teil: 'all', n: 6 };
route(/^\/paare$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Spiel'));
  main.appendChild(h('h1', null, 'Paare finden'));
  main.appendChild(h('p', { class: 'tag' }, 'Tippe einen Begriff (blau) und die passende Erklärung an. Richtig verschwindet, falsch wackelt. Schaffst du es fehlerfrei?'));
  const all = Object.values(DATA.ex).filter(x => x.type === 'slots' && x.pairs);
  const seg = h('div', { class: 'seg', style: { margin: '16px 0' } });
  [['all', 'Alles']].concat(DATA.teile.map(t => [t.id, 'Teil ' + t.nr])).forEach(([k, l]) => { const b = h('button', { type: 'button', class: paareCfg.teil === k ? 'on' : '' }, l); b.addEventListener('click', () => { paareCfg.teil = k; newGame(); }); seg.appendChild(b); });
  const stat = h('div', { class: 'row small mono muted' }), grid = h('div', { class: 'pgrid' }), after = h('div');
  main.appendChild(seg); main.appendChild(stat); main.appendChild(grid); main.appendChild(after);
  let tiles, sel, errs, found, t0, timer;
  function newGame() {
    $$('button', seg).forEach((b, i) => b.classList.toggle('on', i === ['all'].concat(DATA.teile.map(t => t.id)).indexOf(paareCfg.teil)));
    const pool = [];
    all.filter(x => paareCfg.teil === 'all' || teilOfEx(x) === paareCfg.teil).forEach(x => x.pairs.forEach(p => pool.push({ a: p[0], b: [].concat(p[1])[0] })));
    const chosen = [], seenA = new Set();
    shuffle(pool).forEach(p => { if (chosen.length < paareCfg.n && !seenA.has(plain(p.a)) && !chosen.some(c => plain(c.b) === plain(p.b))) { chosen.push(p); seenA.add(plain(p.a)); } });
    tiles = shuffle(chosen.flatMap((p, i) => [{ k: i, s: 'a', t: p.a }, { k: i, s: 'b', t: p.b }]));
    sel = null; errs = 0; found = 0; t0 = Date.now(); after.innerHTML = '';
    clearInterval(timer); timer = setInterval(paintStat, 1000);
    paint();
  }
  onLeave(() => clearInterval(timer));
  function paintStat() { stat.textContent = 'Gefunden ' + found + '/' + tiles.length / 2 + ' · Fehler ' + errs + ' · ' + Math.round((Date.now() - t0) / 1000) + ' s'; }
  function paint() {
    grid.innerHTML = '';
    tiles.forEach((t, i) => {
      const b = h('button', { type: 'button', class: 'ptile ' + t.s + (t.gone ? ' gone' : '') + (sel === i ? ' sel' : ''), html: fmt(t.t), disabled: t.gone });
      b.addEventListener('click', () => tap(i, b));
      grid.appendChild(b);
    });
    paintStat();
  }
  function tap(i, el) {
    if (sel === null) { sel = i; paint(); return; }
    if (sel === i) { sel = null; paint(); return; }
    const a = tiles[sel], b = tiles[i];
    if (a.k === b.k && a.s !== b.s) {
      a.gone = b.gone = true; found++; sel = null; paint();
      if (found === tiles.length / 2) {
        clearInterval(timer); paintStat();
        after.appendChild(h('div', { class: 'fb ok' }, h('h4', null, errs ? '✓ Geschafft' : '★ Fehlerfrei!'), h('p', null, 'Alle ' + found + ' Paare in ' + Math.round((Date.now() - t0) / 1000) + ' s mit ' + errs + ' Fehler' + (errs === 1 ? '' : 'n') + '.')));
        after.appendChild(h('button', { type: 'button', class: 'btn primary', style: { marginTop: '12px' }, onclick: newGame }, 'Neue Runde'));
      }
    } else {
      errs++; const prev = $$('.ptile', grid)[sel];
      [prev, el].forEach(x => { x.classList.add('wrong', 'shake'); });
      sel = null; setTimeout(paint, 450);
    }
  }
  newGame();
});

/* ---------- Lernlandkarte (Dashboard / Lernen) ---------- */
function learnMap() {
  const W = 520, perRow = innerWidth < 600 ? 6 : 9, gap = (W - 72) / (perRow - 1), r = innerWidth < 600 ? 20 : 15, rowH = innerWidth < 600 ? 62 : 52;
  let y = 8; const parts = [];
  DATA.teile.forEach(t => {
    const sts = stationsOf(t.id), rows = Math.ceil(sts.length / perRow);
    parts.push({ t, y0: y, sts, rows }); y += 26 + rows * rowH + 8;
  });
  const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + y, class: 'gfx lmap', role: 'img', 'aria-label': 'Lernlandkarte aller Stationen' });
  parts.forEach(({ t, y0, sts }) => {
    const tt = s('text', { x: 10, y: y0 + 16, class: 'b' }); tt.textContent = 'Teil ' + t.nr + ' · ' + t.title; svg.appendChild(tt);
    const pos = sts.map((st, i) => { const row = Math.floor(i / perRow), col = i % perRow, c = row % 2 ? perRow - 1 - col : col; return [36 + c * gap, y0 + 26 + row * rowH + 22]; });
    let d = ''; pos.forEach(([px, py], i) => { d += (i ? ' L' : 'M') + px + ',' + py; });
    svg.appendChild(s('path', { d, class: 'ln mline' }));
    sts.forEach((st, i) => {
      const [px, py] = pos[i], ss = stState(st.id);
      const cls = ss.conf === 'sitzt' ? 'ms' : ss.conf === 'unsicher' ? 'mu' : ss.seen ? 'mx' : 'mn';
      const a = s('a', { href: '#/station/' + st.id, class: 'mdot ' + cls });
      a.appendChild(s('title', null, (i + 1) + '. ' + st.title));
      a.appendChild(s('circle', { cx: px, cy: py, r }));
      const tx = s('text', { x: px, y: py + 4.5, 'text-anchor': 'middle' }); tx.textContent = i + 1; a.appendChild(tx);
      svg.appendChild(a);
    });
  });
  return h('div', { class: 'gwrap' }, h('div', { class: 'ghint' }, 'Lernlandkarte · Station antippen'), svg,
    h('div', { class: 'small muted', style: { padding: '4px 6px 2px' } }, h('span', { class: 'lg ms' }), ' sitzt  ', h('span', { class: 'lg mu' }), ' unsicher  ', h('span', { class: 'lg mx' }), ' gesehen  ', h('span', { class: 'lg mn' }), ' offen'));
}
