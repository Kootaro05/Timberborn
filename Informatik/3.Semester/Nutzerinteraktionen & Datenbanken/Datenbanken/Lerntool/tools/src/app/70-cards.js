/* =====================================================================
   70-cards.js · Karteikarten (Umdrehen, ehrlich bewerten, Leitner) und „Paare finden“
   Karten werden aus den vorhandenen Inhalten erzeugt:
     Begriff  – Klausur-Safe-Stichpunkte der Form „**Begriff**: Erklärung“
     Fachverb – Satz aus dem Fachverben-Kasten, Verb verdeckt
     Paar     – jede Zeile einer Zuordnungsübung
     Frage    – Prüfungsfragen (frühere Freitextaufgaben) und Klausuraufgaben
   ===================================================================== */
const CARD_KINDS = { begriff: 'Begriff', verb: 'Fachverb', paar: 'Paar', frage: 'Prüfungsfrage' };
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
  Object.values(DATA.fragen).forEach(x => DECK.push({ id: 'kf:' + x.id, kind: 'frage', st: x.st, teil: teilOfEx(x), front: fmt(x.q), back: musterHTML(x.a), long: true }));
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
  crumb('Karteikarten');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Bereich 2 · Karteikarten'));
  main.appendChild(h('h1', null, 'Karteikarten'));
  main.appendChild(h('p', { class: 'tag' }, 'Frage lesen, im Kopf beantworten, Karte umdrehen und ehrlich bewerten: Gewusst · Unsicher · Nicht gewusst. Nicht Gewusstes kommt in derselben Runde und in den nächsten Tagen öfter wieder.'));
  const all = deck();
  const st3 = cs => ({ neu: cs.filter(c => !itemState(c.id)).length, due: cs.filter(c => isDue(itemState(c.id))).length, sicher: cs.filter(c => (itemState(c.id) || {}).box >= 3).length });
  const z = st3(all);
  main.appendChild(h('div', { class: 'kpis', style: { marginTop: '18px' } },
    h('div', { class: 'kpi' }, h('b', { class: 'bad' }, z.due), h('span', null, 'fällig')),
    h('div', { class: 'kpi' }, h('b', null, z.neu), h('span', null, 'noch offen')),
    h('div', { class: 'kpi' }, h('b', { class: 'ok' }, z.sicher), h('span', null, 'sicher')),
    h('div', { class: 'kpi' }, h('b', null, all.length), h('span', null, 'Karten gesamt'))));
  const card = h('div', { class: 'card filters', style: { marginTop: '16px' } });
  card.appendChild(choiceRow('Auswahl', [['due', 'Fällig & neu'], ['all', 'Zufällig']], cardCfg.mode, v => { cardCfg.mode = v; upd(); }));
  card.appendChild(choiceRow('Thema', teilOpts(), cardCfg.teil, v => { cardCfg.teil = v; upd(); }));
  card.appendChild(choiceRow('Stapelgröße', [[10, '10'], [20, '20'], [40, '40'], [999, 'alle']], cardCfg.n, v => { cardCfg.n = +v; upd(); }));
  const kinds = h('div', { class: 'choice', role: 'group', 'aria-label': 'Kartenarten' });
  Object.entries(CARD_KINDS).forEach(([k, l]) => {
    const n = all.filter(c => c.kind === k).length;
    const b = h('button', { type: 'button', class: cardCfg.kinds.includes(k) ? 'on' : '', 'aria-pressed': cardCfg.kinds.includes(k) ? 'true' : 'false' }, l + ' · ' + n);
    b.addEventListener('click', () => { cardCfg.kinds = cardCfg.kinds.includes(k) ? cardCfg.kinds.filter(q => q !== k) : cardCfg.kinds.concat(k); b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'); upd(); });
    kinds.appendChild(b);
  });
  card.appendChild(h('div', { class: 'choicewrap' }, h('div', { class: 'lab' }, 'Kartenarten'), kinds));
  const info = h('span', { class: 'small muted' }), start = h('button', { type: 'button', class: 'btn primary', onclick: () => { const ids = cardPool(cardCfg); if (ids.length) startCards(ids, 'Stapel'); } }, 'Stapel starten');
  function upd() { const n = cardPool(cardCfg).length; info.textContent = n ? n + ' Karten im Stapel' : 'Keine Karten – andere Auswahl treffen'; start.disabled = !n; }
  card.appendChild(h('div', { class: 'row' }, start, info)); upd();
  main.appendChild(card);
  main.appendChild(h('div', { class: 'sechead' }, 'Nach Thema'));
  main.appendChild(h('div', { class: 'teilgrid' }, DATA.teile.map(t => {
    const cs = all.filter(c => c.teil === t.id), q = st3(cs);
    return h('div', { class: 'card teilcard' }, h('div', { class: 'teilnr' }, 'Teil ' + t.nr), h('h3', null, t.title),
      h('div', { class: 'barlbl' }, h('span', null, cs.length + ' Karten'), h('span', null, q.sicher + ' sicher · ' + q.due + ' fällig · ' + q.neu + ' offen')),
      bar([[q.sicher / Math.max(1, cs.length), 's'], [(cs.length - q.sicher - q.neu) / Math.max(1, cs.length), 'x']]),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('button', { type: 'button', class: 'btn sm', onclick: () => { const ids = cardPool({ ...cardCfg, teil: t.id, kinds: Object.keys(CARD_KINDS) }); if (ids.length) startCards(ids, 'Teil ' + t.nr); else toast('Alles erledigt – nichts fällig.'); } }, 'Fällige lernen')));
  })));
});
route(/^\/karten\/st\/([\w-]+)$/, (main, sid) => { const ids = cardPool({ ...cardCfg, kinds: Object.keys(CARD_KINDS) }, sid); if (!ids.length) { go('#/karten'); return; } startCards(ids, stationById(sid).title); });

route(/^\/karten\/run$/, main => {
  if (!CARDS) { go('#/karten'); return; }
  const C = CARDS;
  if (!C.q.length) {
    crumb(['Karteikarten', '#/karten'], C.title);
    main.appendChild(h('p', { class: 'eyebrow' }, 'Karteikarten · ' + C.title));
    main.appendChild(h('h1', null, 'Stapel durch.'));
    main.appendChild(h('div', { class: 'grid3', style: { marginTop: '18px' } },
      h('div', { class: 'card' }, h('div', { class: 'stat', style: { color: 'var(--green)' } }, C.res[1]), h('div', { class: 'statlbl' }, 'gewusst')),
      h('div', { class: 'card' }, h('div', { class: 'stat', style: { color: 'var(--amber)' } }, C.res[0.5]), h('div', { class: 'statlbl' }, 'unsicher')),
      h('div', { class: 'card' }, h('div', { class: 'stat', style: { color: 'var(--red)' } }, C.res[0]), h('div', { class: 'statlbl' }, 'nicht gewusst'))));
    main.appendChild(h('p', { class: 'small muted', style: { marginTop: '12px' } }, 'Nicht Gewusstes kommt laut Leitner-System bald wieder, Gewusstes erst in einigen Tagen.'));
    main.appendChild(h('div', { class: 'row', style: { marginTop: '16px' } }, h('a', { class: 'btn primary', href: '#/karten' }, 'Neuer Stapel'), h('a', { class: 'btn', href: '#/' }, 'Übersicht')));
    return;
  }
  const c = cardById(C.q[0]);
  const st = stationById(c.st);
  crumb(['Karteikarten', '#/karten'], C.title + ' · ' + C.done.length + '/' + C.total);
  main.appendChild(h('div', { class: 'row' }, h('p', { class: 'eyebrow', style: { margin: 0 } }, 'Karteikarten · ' + C.title), h('span', { class: 'spacer' }), h('span', { class: 'mono small muted' }, C.done.length + ' / ' + C.total + ' sicher' + (C.q.length + C.done.length > C.total ? ' · ' + (C.q.length + C.done.length - C.total) + ' Wiederholungen' : ''))));
  main.appendChild(h('div', { class: 'bar', style: { margin: '6px 0 16px' } }, h('i', { class: 's', style: { width: (C.done.length / Math.max(C.total, C.done.length + C.q.length) * 100) + '%' } })));
  const front = h('div', { class: 'fface ffront' + (c.long ? ' long' : '') }, h('div', { class: 'fmeta' }, h('span', { class: 'pill n' }, CARD_KINDS[c.kind]), h('span', null, st ? st.title : '')), h('div', { class: 'ftext', html: c.front }), h('div', { class: 'ftap' }, 'antippen zum Umdrehen'));
  const back = h('div', { class: 'fface fback' + (c.long ? ' long' : '') }, h('div', { class: 'fmeta' }, h('span', { class: 'pill s' }, 'Antwort'), h('span', null, st ? st.title : '')), h('div', { class: 'ftext', html: c.back }));
  const flip = h('div', { class: 'fcard', role: 'button', tabindex: 0, 'aria-label': 'Karte umdrehen' }, front, back);
  const badgeOk = h('div', { class: 'swbadge ok' }, '✓ gewusst'), badgeNo = h('div', { class: 'swbadge no' }, '✗ nicht gewusst');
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
  // Bewerten erst nach dem Umdrehen – sonst verführt es zum Raten
  const showBtn = h('button', { type: 'button', class: 'btn primary wide', onclick: () => doFlip() }, 'Antwort zeigen');
  const btns = h('div', { class: 'frate hidden' },
    h('button', { type: 'button', class: 'btn bad', onclick: () => fly(-1, 0) }, '✗ Nicht gewusst'),
    h('button', { type: 'button', class: 'btn mid', onclick: () => rate(0.5) }, '≈ Unsicher'),
    h('button', { type: 'button', class: 'btn ok', onclick: () => fly(1, 1) }, '✓ Gewusst'));
  main.appendChild(h('div', { class: 'fctl' }, showBtn, btns));
  main.appendChild(h('p', { class: 'small muted khint', style: { textAlign: 'center' } }, 'Tastatur: Leertaste umdrehen · danach → gewusst · ↓ unsicher · ← nicht gewusst'));
  if (st) main.appendChild(h('p', { style: { textAlign: 'center' } }, h('a', { class: 'btn sm ghost', href: '#/station/' + st.id }, '↩ Station ansehen')));

  let flipped = false;
  const doFlip = () => { flip.classList.toggle('flip'); if (!flipped) { flipped = true; showBtn.classList.add('hidden'); btns.classList.remove('hidden'); } };
  function fly(dir, q) {
    swipe.style.transition = 'transform .25s ease, opacity .25s';
    swipe.style.transform = 'translateX(' + dir * 120 + '%) rotate(' + dir * 18 + 'deg)'; swipe.style.opacity = '0';
    setTimeout(() => rate(q), 220);
  }
  // Wischen mit Pointer-Events
  let d = null;
  swipe.addEventListener('pointerdown', e => { if (e.button > 0 || !flipped) return; d = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; swipe.style.transition = 'none'; });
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
    else if (!flipped) return;
    else if (e.key === 'ArrowRight') fly(1, 1); else if (e.key === 'ArrowLeft') fly(-1, 0); else if (e.key === 'ArrowDown') { e.preventDefault(); rate(0.5); }
  };
  document.addEventListener('keydown', key); onLeave(() => document.removeEventListener('keydown', key));
});

/* ---------- Paare finden (antippen) ---------- */
const paareCfg = { teil: 'all', n: 6 };
route(/^\/paare$/, main => {
  crumb(['Üben', '#/ueben'], 'Paare finden');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Üben · Spiel'));
  main.appendChild(h('h1', null, 'Paare finden'));
  main.appendChild(h('p', { class: 'tag' }, 'Tippe einen Begriff (blau) und die passende Erklärung an. Richtig verschwindet, falsch wackelt. Schaffst du es fehlerfrei?'));
  const all = Object.values(DATA.ex).filter(x => x.type === 'slots' && x.pairs);
  const seg = choiceRow('', teilOpts('Alles'), paareCfg.teil, v => { paareCfg.teil = v; newGame(); });
  const stat = h('div', { class: 'row small mono muted' }), grid = h('div', { class: 'pgrid' }), after = h('div');
  main.appendChild(seg); main.appendChild(stat); main.appendChild(grid); main.appendChild(after);
  let tiles, sel, errs, found, t0, timer;
  function newGame() {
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
