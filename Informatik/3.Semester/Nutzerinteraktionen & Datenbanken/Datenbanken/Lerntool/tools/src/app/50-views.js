/* =====================================================================
   50-views.js · Dashboard, Lernmodus (Stationen), Übungen, Abfrage, Spickzettel
   ===================================================================== */

/* ---------- Kennzahlen ---------- */
function teilStats(teil) {
  const sts = stationsOf(teil);
  const exs = Object.values(DATA.ex).filter(x => teilOfEx(x) === teil);
  const c = { n: sts.length, s: 0, u: 0, seen: 0, ex: exs.length, solved: 0 };
  sts.forEach(s => { const st = stState(s.id); if (st.conf === 'sitzt') c.s++; else if (st.conf === 'unsicher') c.u++; else if (st.seen) c.seen++; });
  exs.forEach(x => { if (solved(x.id)) c.solved++; });
  return c;
}
function dueIds(filter) { return Object.values(DATA.ex).filter(x => (!filter || filter(x)) && isDue(itemState(x.id))).map(x => x.id); }
function bar(parts) { return h('div', { class: 'bar' }, parts.map(([v, c]) => v > 0 ? h('i', { class: c, style: { width: (v * 100).toFixed(1) + '%' } }) : null)); }
function stationPill(id) { const c = stState(id).conf; return c === 'sitzt' ? h('span', { class: 'pill s' }, 'sitzt') : c === 'unsicher' ? h('span', { class: 'pill u' }, 'noch unsicher') : stState(id).seen ? h('span', { class: 'pill' }, 'gesehen') : null; }

/* ---------- Dashboard ---------- */
route(/^\/$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Relationale Datenbanken · Prof. Paar · Lerntool'));
  main.appendChild(h('h1', null, 'Datenbanken', h('span', { class: 'sub' }, 'interaktiv lernen.')));
  main.appendChild(h('p', { class: 'tag' }, 'Stationen lesen, ER-Diagramme bestücken, Relationenalgebra rechnen, Normalformen zerlegen, B-Bäume bauen und SQL schreiben – und am Ende die Klausur vom letzten Jahr in 80 Minuten. Dein Fortschritt bleibt in diesem Browser.'));

  main.appendChild(h('div', { class: 'tiles' },
    [['#/karten', '🃏', 'Karteikarten', deck().length + ' Karten umdrehen und wischen'], ['#/paare', '🧩', 'Paare finden', 'Begriff + Erklärung antippen'], ['#/ueben', '✋', 'Ziehen & Bauen', 'Abläufe sortieren, Diagramme bestücken'], ['#/sim', '⚙️', 'Simulatoren', 'B-Baum, Relationenalgebra, Normalformen, ER → Relationen']]
      .map(([href, ico, t, d]) => h('a', { class: 'tile', href }, h('span', { class: 'ti' }, ico), h('b', null, t), h('span', null, d)))));
  main.appendChild(learnMap());
  const due = dueIds(), all = Object.keys(DATA.ex).length, solvedN = Object.keys(DATA.ex).filter(solved).length;
  const sitzt = DATA.stations.filter(s => stState(s.id).conf === 'sitzt').length;
  const lastExam = ST.exams[ST.exams.length - 1];
  main.appendChild(h('div', { class: 'grid3', style: { marginTop: '24px' } },
    h('div', { class: 'card' }, h('div', { class: 'stat' }, due.length), h('div', { class: 'statlbl' }, 'heute fällig (Spaced Repetition)'),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn primary sm', href: '#/quiz/start/due' }, due.length ? 'Jetzt wiederholen' : 'Neue Karten lernen'))),
    h('div', { class: 'card' }, h('div', { class: 'stat' }, String(solvedN), h('span', { class: 'muted', style: { fontSize: '20px' } }, ' / ' + all)), h('div', { class: 'statlbl' }, 'Übungen mindestens einmal gelöst'),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn sm', href: '#/ueben' }, 'Zu den Übungen'))),
    h('div', { class: 'card' }, h('div', { class: 'stat' }, lastExam ? lastExam.pts + ' / ' + lastExam.max : '–'), h('div', { class: 'statlbl' }, lastExam ? 'letzte Probeklausur (' + new Date(lastExam.date).toLocaleDateString('de-DE') + ')' : 'noch keine Probeklausur'),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn sm', href: '#/klausur' }, ST.examRun ? 'Klausur fortsetzen' : 'Klausur starten')))));

  main.appendChild(h('div', { class: 'sechead' }, 'Fortschritt pro Teil'));
  main.appendChild(h('div', { class: 'grid3' }, DATA.teile.map(t => {
    const c = teilStats(t.id);
    return h('div', { class: 'card teilcard' }, h('div', { class: 'teilnr' }, 'Teil ' + t.nr), h('h3', null, t.title),
      h('div', { class: 'barlbl' }, h('span', null, 'Stationen'), h('span', null, c.s + ' sitzt · ' + c.u + ' unsicher · ' + c.n)), bar([[c.s / c.n, 's'], [c.u / c.n, 'u'], [c.seen / c.n, 'x']]),
      h('div', { class: 'barlbl' }, h('span', null, 'Übungen gelöst'), h('span', null, c.solved + ' / ' + c.ex)), bar([[c.solved / Math.max(1, c.ex), 's']]),
      h('div', { class: 'row', style: { marginTop: '14px' } }, h('a', { class: 'btn sm', href: '#/lernen#' + t.id }, 'Lernen'), h('a', { class: 'btn sm', href: '#/quiz/start/teil/' + t.id }, 'Abfragen')));
  })));
  main.appendChild(h('p', { class: 'small muted', style: { marginTop: '8px' } }, h('span', { style: { color: 'var(--green)' } }, '■'), ' sitzt  ', h('span', { style: { color: 'var(--amber)' } }, '■'), ' noch unsicher  ', h('span', { style: { color: 'var(--indigo)' } }, '■'), ' gesehen'));

  // Schwächen
  const weakSt = DATA.stations.filter(s => stState(s.id).conf === 'unsicher');
  const weakEx = Object.values(DATA.ex).filter(x => weakItem(x.id)).slice(0, 12);
  main.appendChild(h('div', { class: 'sechead' }, 'Schwächen-Tracker'));
  const wk = h('div', { class: 'card' });
  if (!weakSt.length && !weakEx.length) wk.appendChild(h('p', { class: 'muted', style: { margin: 0 } }, 'Noch keine Schwächen erfasst. Markiere Stationen als „Noch unsicher“ oder löse Übungen – falsch Gelöstes landet automatisch hier.'));
  weakSt.forEach(s => wk.appendChild(h('div', { class: 'weak' }, h('span', { class: 'pill u' }, 'Station'), h('a', { href: '#/station/' + s.id }, s.title), h('span', { class: 'pill' }, 'Teil ' + teilById(s.teil).nr))));
  weakEx.forEach(x => wk.appendChild(h('div', { class: 'weak' }, h('span', { class: 'pill r' }, TYPE_LABEL[x.type]), h('a', { href: '#/ex/' + x.id, html: fmt(x.title) }), boxDots(x.id))));
  if (weakSt.length || weakEx.length) wk.appendChild(h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn primary sm', href: '#/quiz/start/weak' }, 'Schwächen gezielt abfragen')));
  main.appendChild(wk);

  // Spickzettel-Schnellansicht
  main.appendChild(h('div', { class: 'sechead' }, 'Spickzettel-Schnellansicht'));
  main.appendChild(h('div', { class: 'grid3' }, DATA.teile.map(t => {
    const d = h('details', { class: 'card' }, h('summary', { style: { cursor: 'pointer', fontWeight: 600 } }, 'Teil ' + t.nr + ' · ' + t.title));
    d.appendChild(h('div', { class: 'small', style: { marginTop: '10px' }, html: ul((DATA.spick[t.id] || []).flatMap(g => g.items).slice(0, 10)) }));
    d.appendChild(h('a', { class: 'btn sm', href: '#/spick' }, 'Ganzer Spickzettel'));
    return d;
  })));

  // Klausur-Info + Daten
  main.appendChild(h('div', { class: 'grid2', style: { marginTop: '28px' } },
    h('div', { class: 'erklaer' }, h('div', { class: 'ico' }, '💡'), h('div', null, h('div', { class: 'lbl' }, 'So zählt die Klausur'),
      h('p', { html: fmt('**80 Minuten**, sechs Aufgaben wie im letzten Jahr: **ER-Diagramm** (02-01) · **Relationenalgebra rechnen** (03-02) · **ER → minimales Schema** (04-04) · **Normalformen** (04-05) · **B-Baum aufbauen und löschen** (07-01/02) · **Schema in SQL** (05-02). Fast alles ist Handwerk – üben statt auswendig lernen.') }))),
    h('div', { class: 'card' }, h('h3', null, 'Fortschritt sichern'),
      h('p', { class: 'small muted' }, 'Alles liegt lokal im Browser (localStorage). Für Backup oder Gerätewechsel exportieren und auf dem anderen Gerät importieren.' + (memOnly ? ' Achtung: Speichern ist in diesem Browser blockiert – nichts bleibt erhalten.' : '')),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: exportState }, '⇩ Export (JSON)'),
        (() => { const f = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden' }); f.addEventListener('change', () => f.files[0] && importState(f.files[0], render)); return h('label', { class: 'btn sm' }, '⇧ Import', f); })(),
        h('button', { class: 'btn sm ghost', type: 'button', onclick: () => { ask('Gesamten Lernfortschritt in diesem Browser löschen?', () => { ST = freshState(); save(); render(); }) } }, 'Zurücksetzen')))));
});

/* ---------- Lernmodus: Übersicht ---------- */
route(/^\/lernen$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Lernmodus'));
  main.appendChild(h('h1', null, 'Stationen'));
  main.appendChild(learnMap());
  main.appendChild(h('p', { class: 'tag' }, 'Jede Station: Worum geht es? · interaktive Grafik · Klausur-Safe-Stichpunkte · Fachverben · passende Übungen. Am Ende selbst einschätzen: „Noch unsicher“ oder „Sitzt“.'));
  DATA.teile.forEach(t => {
    const c = teilStats(t.id);
    main.appendChild(h('h2', { id: t.id }, h('span', { class: 'muted', style: { fontFamily: 'var(--mono)', fontSize: '13px', letterSpacing: '.15em', display: 'block' } }, 'TEIL ' + t.nr + ' VON ' + DATA.teile.length), t.title));
    main.appendChild(h('p', { class: 'muted small' }, t.lead + ' · ' + c.s + '/' + c.n + ' sitzen'));
    main.appendChild(h('div', { class: 'stlist' }, stationsOf(t.id).map((s, i) => {
      const conf = stState(s.id).conf;
      return h('a', { class: 'stitem' + (conf === 'sitzt' ? ' s' : conf === 'unsicher' ? ' u' : ''), href: '#/station/' + s.id },
        h('span', { class: 'stnum' }, i + 1), h('span', { class: 't' }, h('b', null, s.title), h('span', null, s.ref || '')), stationPill(s.id));
    })));
  });
  const anchor = location.hash.split('#')[2];
  if (anchor) setTimeout(() => { const el = document.getElementById(anchor); if (el) el.scrollIntoView(); }, 30);
});

/* ---------- Lernmodus: Station ---------- */
route(/^\/station\/([\w-]+)$/, (main, id) => {
  const s = stationById(id);
  if (!s) { main.appendChild(h('p', null, 'Station nicht gefunden.')); return; }
  markSeen(s.id);
  const t = teilById(s.teil), list = stationsOf(s.teil), idx = list.indexOf(s);
  main.appendChild(h('div', { class: 'a-head' }, h('div', { class: 'a-num' }, idx + 1), h('div', null, h('div', { class: 'ey' }, 'Teil ' + t.nr + ' · ' + (s.ref || t.title)), h('h1', null, s.title))));
  if (s.worum) main.appendChild(h('div', { class: 'erklaer' }, h('div', { class: 'ico' }, '💡'), h('div', null, h('div', { class: 'lbl' }, 'Worum geht es?'), h('div', { html: [].concat(s.worum).map(p => '<p>' + fmt(p) + '</p>').join('') }))));
  (s.g ? [].concat(s.g) : []).forEach(gid => main.appendChild(renderGraphic(gid)));
  const grid = h('div', { class: 'gridst' });
  grid.appendChild(h('div', { class: 'safe' }, h('div', { class: 'safe-head' }, 'Klausur-Safe'), h('div', { class: 'safe-body', html: ul(s.safe) })));
  if (s.verben && s.verben.length) grid.appendChild(h('div', { class: 'vbox' }, h('div', { class: 'safe-head' }, 'Fachverben-Fokus'),
    h('div', { class: 'vlist' }, h('p', { class: 'small muted', style: { margin: '4px 0 6px' } }, 'Schema: Fachbegriff + erklärender Halbsatz mit präzisem Verb.'),
      s.verben.map(([v, satz]) => h('div', { class: 'vitem', html: '<span class="vb">' + esc(v) + '</span> ' + fmt(satz) })))));
  main.appendChild(grid);
  (s.blocks || []).forEach(b => main.appendChild(h('div', { class: b.k === 'bsp' ? 'beispiel' : b.k === 'warn' ? 'warn' : 'ref' }, b.h ? (b.k === 'bsp' ? h('div', { class: 'lbl' }, b.h) : h('h4', null, b.h)) : null, h('div', { html: b.html ? b.html : fmt(b.t || '') }))));

  const exs = exOfStation(s.id);
  if (exs.length || (s.sims || []).length) {
    main.appendChild(h('div', { class: 'sechead' }, 'Üben zu dieser Station'));
    main.appendChild(h('div', { class: 'exlist' }, (s.sims || []).map(sid => { const sm = SIMS.find(z => z.id === sid); return h('a', { class: 'exitem', href: '#/sim/' + sid }, h('span', { class: 'ty' }, 'Simulator'), h('span', { class: 'nm' }, sm.t)); }),
      exs.map(x => h('a', { class: 'exitem', href: '#/ex/' + x.id }, h('span', { class: 'ty' }, TYPE_LABEL[x.type]), h('span', { class: 'nm', html: fmt(x.title) }), boxDots(x.id)))));
    const nk = deck().filter(c => c.st === s.id).length;
    main.appendChild(h('div', { class: 'row' }, exs.length ? h('a', { class: 'btn primary', href: '#/quiz/start/st/' + s.id }, 'Diese Station abfragen (' + exs.length + ')') : null,
      nk ? h('a', { class: 'btn', href: '#/karten/st/' + s.id }, '🃏 Karteikarten (' + nk + ')') : null));
  }
  if (s.klausur) main.appendChild(h('p', { class: 'small muted', style: { marginTop: '14px' } }, 'In der Klausur vom letzten Jahr: ', s.klausur.map(n => h('a', { href: '#/klausur/aufgabe/' + n, style: { marginRight: '8px' } }, 'Aufgabe ' + n))));

  const conf = h('div', { class: 'conf' }, h('span', { class: 'muted small' }, 'Selbsteinschätzung:'));
  const paintConf = () => {
    conf.querySelectorAll('button').forEach(b => b.remove());
    const c = stState(s.id).conf;
    conf.appendChild(h('button', { type: 'button', class: 'btn' + (c === 'unsicher' ? ' on-u' : ''), onclick: () => { setConf(s.id, 'unsicher'); paintConf(); } }, '◐ Noch unsicher'));
    conf.appendChild(h('button', { type: 'button', class: 'btn' + (c === 'sitzt' ? ' on-s' : ''), onclick: () => { setConf(s.id, 'sitzt'); paintConf(); } }, '✓ Sitzt'));
  };
  paintConf();
  main.appendChild(conf);
  const prev = list[idx - 1], next = list[idx + 1];
  main.appendChild(h('div', { class: 'pager' }, prev ? h('a', { class: 'btn', href: '#/station/' + prev.id }, '← ' + prev.title) : h('span'), next ? h('a', { class: 'btn', href: '#/station/' + next.id }, next.title + ' →') : h('a', { class: 'btn', href: '#/lernen' }, 'Zur Übersicht')));
});

/* ---------- Übungen ---------- */
const TYPE_ORDER = [['order', 'Ablauf-Sortierer', 'Mehrstufige Prozesse in die richtige Reihenfolge ziehen.'], ['slots', 'Diagramm-Baukasten & Zuordnung', 'Komponenten an die richtige Stelle im Diagramm ziehen.'], ['buckets', 'Kategorien zuordnen', 'Begriffe in die passende Gruppe sortieren.'], ['cloze', 'Fachverben- & Lückentext-Trainer', 'Sätze aus den Musterlösungen mit dem präzisen Fachverb vervollständigen.'], ['calc', 'Rechenaufgaben', 'Zufällig erzeugt – beliebig oft neu.'], ['mc', 'Auswahlfragen', 'Schnelle Verständnischecks.'], ['free', 'Freitext-Stichpunkte', 'Übung 1, Selbsttest-Fragen und Varianten: erst selbst schreiben, dann mit der Musterlösung vergleichen.']];
let uebenTeil = 'all';
route(/^\/ueben$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Übungen'));
  main.appendChild(h('h1', null, 'Üben'));
  main.appendChild(h('p', { class: 'tag' }, Object.keys(DATA.ex).length + ' Übungen. Die Punkte rechts zeigen das Leitner-Fach (1–5): je voller, desto seltener kommt die Übung in der Wiederholung.'));
  const seg = h('div', { class: 'seg', style: { margin: '18px 0' } });
  const box = h('div');
  [['all', 'Alle Teile']].concat(DATA.teile.map(t => [t.id, 'Teil ' + t.nr])).forEach(([k, l]) => seg.appendChild(h('button', { type: 'button', 'data-k': k, onclick: () => { uebenTeil = k; paint(); } }, l)));
  function paint() {
    $$('button', seg).forEach(b => b.classList.toggle('on', b.dataset.k === uebenTeil));
    box.innerHTML = '';
    TYPE_ORDER.forEach(([ty, name, desc]) => {
      const xs = Object.values(DATA.ex).filter(x => x.type === ty && (uebenTeil === 'all' || teilOfEx(x) === uebenTeil));
      if (!xs.length) return;
      box.appendChild(h('h2', null, name, ' ', h('span', { class: 'pill' }, xs.length)));
      box.appendChild(h('p', { class: 'muted small' }, desc));
      box.appendChild(h('div', { class: 'exlist' }, xs.map(x => h('a', { class: 'exitem', href: '#/ex/' + x.id }, h('span', { class: 'ty' }, 'Teil ' + teilById(teilOfEx(x)).nr), h('span', { class: 'nm', html: fmt(x.title) }), boxDots(x.id)))));
    });
  }
  main.appendChild(h('div', { class: 'tiles', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' } },
    h('a', { class: 'tile', href: '#/karten' }, h('span', { class: 'ti' }, '🃏'), h('b', null, 'Karteikarten'), h('span', null, 'umdrehen, wischen, Leitner')),
    h('a', { class: 'tile', href: '#/paare' }, h('span', { class: 'ti' }, '🧩'), h('b', null, 'Paare finden'), h('span', null, 'antippen gegen die Uhr')),
    h('a', { class: 'tile', href: '#/sim' }, h('span', { class: 'ti' }, '⚙️'), h('b', null, 'Simulatoren'), h('span', null, 'Schritt für Schritt'))));
  main.appendChild(seg); main.appendChild(box); paint();
});
route(/^\/ex\/([\w-]+)$/, (main, id) => {
  const x = DATA.ex[id];
  if (!x) { main.appendChild(h('p', null, 'Übung nicht gefunden.')); return; }
  const sibs = exOfStation(x.st), i = sibs.indexOf(x), nx = sibs[i + 1];
  main.appendChild(h('p', { class: 'eyebrow' }, h('a', { href: '#/ueben', style: { color: 'inherit', textDecoration: 'none' } }, '← Übungen')));
  main.appendChild(exerciseView(x, nx ? { next: () => go('#/ex/' + nx.id), nextLabel: 'Nächste Übung zur Station →' } : {}));
  main.appendChild(h('div', { class: 'row' }, h('a', { class: 'btn sm', href: '#/station/' + x.st }, '↩ Zur Station: ' + stationById(x.st).title), nx ? h('a', { class: 'btn sm ghost', href: '#/ex/' + nx.id }, 'überspringen →') : null));
});

/* ---------- Abfragemodus ---------- */
let QUIZ = null;
const quizCfg = { mode: 'due', teil: 'all', n: 10, types: Object.keys(TYPE_LABEL) };
function buildQuiz(ids, title) { QUIZ = { ids, i: 0, res: [], title }; go('#/quiz/run'); }
function poolFor(cfg) {
  const xs = Object.values(DATA.ex).filter(x => (cfg.teil === 'all' || teilOfEx(x) === cfg.teil) && cfg.types.includes(x.type));
  if (cfg.mode === 'weak') return shuffle(xs.filter(x => weakItem(x.id) || stState(x.st).conf === 'unsicher')).slice(0, cfg.n).map(x => x.id);
  if (cfg.mode === 'rand') return shuffle(xs).slice(0, cfg.n).map(x => x.id);
  const due = shuffle(xs.filter(x => isDue(itemState(x.id)))).sort((a, b) => itemState(a.id).box - itemState(b.id).box);
  const neu = shuffle(xs.filter(x => !itemState(x.id)));
  return due.concat(neu).slice(0, cfg.n).map(x => x.id);
}
route(/^\/quiz\/start\/(due|weak)$/, (main, m) => { const ids = poolFor({ ...quizCfg, mode: m, teil: 'all', types: Object.keys(TYPE_LABEL) }); if (!ids.length) { toast(m === 'weak' ? 'Keine Schwächen erfasst.' : 'Nichts fällig.'); go('#/quiz'); return; } buildQuiz(ids, m === 'weak' ? 'Schwächen' : 'Wiederholung'); });
route(/^\/quiz\/start\/teil\/(\w+)$/, (main, t) => { const ids = poolFor({ ...quizCfg, mode: 'due', teil: t, types: Object.keys(TYPE_LABEL) }); buildQuiz(ids.length ? ids : poolFor({ ...quizCfg, mode: 'rand', teil: t, types: Object.keys(TYPE_LABEL) }), 'Teil ' + teilById(t).nr); });
route(/^\/quiz\/start\/st\/([\w-]+)$/, (main, sid) => buildQuiz(shuffle(exOfStation(sid).map(x => x.id)), stationById(sid).title));
route(/^\/quiz$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Abfragemodus'));
  main.appendChild(h('h1', null, 'Quiz-Session'));
  main.appendChild(h('p', { class: 'tag' }, 'Gemischt aus Drag & Drop, Zuordnung, Rechnen, Lückentexten und Freitext. „Fällig & neu“ nutzt Spaced Repetition: Gewusstes kommt seltener, Falsches bald wieder.'));
  const card = h('div', { class: 'card cfg', style: { marginTop: '22px' } });
  const mkSeg = (lab, key, opts) => {
    const seg = h('div', { class: 'seg' });
    opts.forEach(([v, l]) => { const b = h('button', { type: 'button', class: quizCfg[key] === v ? 'on' : '' }, l); b.addEventListener('click', () => { quizCfg[key] = v; $$('button', seg).forEach(z => z.classList.toggle('on', z === b)); upd(); }); seg.appendChild(b); });
    return h('div', null, h('div', { class: 'lab' }, lab), seg);
  };
  card.appendChild(mkSeg('Auswahl', 'mode', [['due', 'Fällig & neu'], ['rand', 'Zufällig'], ['weak', 'Schwächen']]));
  card.appendChild(mkSeg('Thema', 'teil', [['all', 'Alles']].concat(DATA.teile.map(t => [t.id, 'Teil ' + t.nr + ' · ' + t.short]))));
  card.appendChild(mkSeg('Anzahl', 'n', [[5, '5'], [10, '10'], [20, '20'], [40, '40']]));
  const types = h('div', { class: 'row' });
  Object.entries(TYPE_LABEL).forEach(([k, l]) => {
    const cb = h('input', { type: 'checkbox', checked: quizCfg.types.includes(k) });
    cb.addEventListener('change', () => { quizCfg.types = cb.checked ? quizCfg.types.concat(k) : quizCfg.types.filter(z => z !== k); upd(); });
    types.appendChild(h('label', { class: 'pill', style: { cursor: 'pointer', padding: '5px 10px', fontSize: '12.5px' } }, cb, ' ', l));
  });
  card.appendChild(h('div', null, h('div', { class: 'lab' }, 'Aufgabentypen'), types));
  const info = h('p', { class: 'small muted', style: { margin: 0 } });
  const start = h('button', { type: 'button', class: 'btn primary', onclick: () => { const ids = poolFor(quizCfg); if (ids.length) buildQuiz(ids, 'Session'); } }, 'Session starten');
  function upd() { const n = poolFor(quizCfg).length; info.textContent = n ? n + ' Aufgaben werden gestellt.' : 'Keine passenden Aufgaben – andere Auswahl treffen.'; start.disabled = !n; }
  card.appendChild(h('div', { class: 'row' }, start, info)); upd();
  main.appendChild(card);
  if (QUIZ && QUIZ.i < QUIZ.ids.length) main.appendChild(h('p', null, h('a', { class: 'btn', href: '#/quiz/run' }, 'Laufende Session fortsetzen (' + QUIZ.i + '/' + QUIZ.ids.length + ')')));
});
route(/^\/quiz\/run$/, main => {
  if (!QUIZ) { go('#/quiz'); return; }
  const Q = QUIZ;
  const prog = h('div', { class: 'qprog' }, Q.ids.map((_, i) => h('i', { class: i < Q.res.length ? (Q.res[i] >= 1 ? 'ok' : Q.res[i] > 0 ? 'part' : 'bad') : i === Q.i ? 'cur' : '' })));
  main.appendChild(h('div', { class: 'row' }, h('p', { class: 'eyebrow', style: { margin: 0 } }, 'Abfrage · ' + Q.title), h('span', { class: 'spacer' }), h('span', { class: 'mono small muted' }, Math.min(Q.i + 1, Q.ids.length) + ' / ' + Q.ids.length)));
  main.appendChild(prog);
  if (Q.i >= Q.ids.length) {
    const ok = Q.res.filter(q => q >= 1).length, part = Q.res.filter(q => q > 0 && q < 1).length;
    main.appendChild(h('h1', null, 'Geschafft.'));
    main.appendChild(h('p', { class: 'tag' }, ok + ' richtig, ' + part + ' teilweise, ' + (Q.res.length - ok - part) + ' falsch von ' + Q.res.length + '.'));
    main.appendChild(h('div', { class: 'exlist', style: { marginTop: '18px' } }, Q.ids.map((id, i) => { const x = DATA.ex[id]; return h('a', { class: 'exitem', href: '#/ex/' + id }, h('span', { class: 'pill ' + (Q.res[i] >= 1 ? 's' : Q.res[i] > 0 ? 'u' : 'r') }, Q.res[i] >= 1 ? '✓' : Q.res[i] > 0 ? '≈' : '✗'), h('span', { class: 'nm', html: fmt(x.title) }), h('span', { class: 'ty' }, TYPE_LABEL[x.type])); })));
    const wrong = Q.ids.filter((_, i) => Q.res[i] < 1);
    main.appendChild(h('div', { class: 'row', style: { marginTop: '18px' } }, wrong.length ? h('button', { type: 'button', class: 'btn primary', onclick: () => buildQuiz(shuffle(wrong), 'Nachholen') }, 'Nicht gewusste wiederholen (' + wrong.length + ')') : null, h('a', { class: 'btn', href: '#/quiz' }, 'Neue Session'), h('a', { class: 'btn ghost', href: '#/' }, 'Übersicht')));
    return;
  }
  const x = DATA.ex[Q.ids[Q.i]];
  main.appendChild(exerciseView(x, { onResult: q => { Q.res[Q.i] = q; }, next: () => { if (Q.res[Q.i] == null) Q.res[Q.i] = 0; Q.i++; render(); }, nextLabel: Q.i + 1 < Q.ids.length ? 'Nächste Aufgabe →' : 'Auswertung →' }));
  main.appendChild(h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { Q.res[Q.i] = 0; record(x.id, 0); Q.i++; render(); } }, 'Weiß ich nicht → überspringen'), h('span', { class: 'spacer' }), h('a', { class: 'btn sm ghost', href: '#/quiz' }, 'Session beenden')));
});

/* ---------- Spickzettel ---------- */
route(/^\/spick$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Zum Auswendiglernen'));
  main.appendChild(h('h1', null, 'Spickzettel'));
  const q = h('input', { type: 'search', class: 'search', placeholder: 'Filtern, z. B. „BCNF“, „Split“, „foreign key“ …', 'aria-label': 'Spickzettel filtern' });
  main.appendChild(h('div', { style: { margin: '18px 0' } }, q));
  const sp = h('div', { class: 'spick' });
  DATA.teile.forEach(t => {
    sp.appendChild(h('h2', null, 'Teil ' + t.nr + ' · ' + t.title));
    (DATA.spick[t.id] || []).forEach(g => { sp.appendChild(h('h3', null, g.h)); sp.appendChild(h('div', { html: ul(g.items) })); });
  });
  sp.appendChild(h('h2', null, 'SQL auf einen Blick (MySQL)'));
  sp.appendChild(h('div', { class: 'tblwrap', html: '<table class="t"><tr><th>Syntax</th><th>macht</th><th>Beispiel / Hinweis</th></tr>' + DATA.befehle.map(r => '<tr class="srow"><td><code>' + esc(r[0]) + '</code></td><td>' + fmt(r[1]) + '</td><td>' + fmt(r[2]) + '</td></tr>').join('') + '</table>' }));
  sp.appendChild(h('h2', null, 'Symbole und Notationen'));
  sp.appendChild(h('div', { class: 'tblwrap', html: '<table class="t"><tr><th>Zeichen</th><th>Bedeutung</th></tr>' + DATA.bruecken.map(r => '<tr class="srow"><td>' + fmt(r[0]) + '</td><td>' + fmt(r[1]) + '</td></tr>').join('') + '</table>' }));
  main.appendChild(sp);
  q.addEventListener('input', () => {
    const v = norm(q.value);
    $$('li, tr.srow', sp).forEach(li => { const hit = !v || norm(li.textContent).includes(v); li.classList.toggle('off', !hit); li.style.display = hit ? '' : 'none'; });
  });
});
