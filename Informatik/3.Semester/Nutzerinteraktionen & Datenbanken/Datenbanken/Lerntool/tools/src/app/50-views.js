/* =====================================================================
   50-views.js · Die vier Bereiche
     Start    – Fortschritt, „weiter, wo du warst“, schwierige/beherrschte Themen
     Lernen   – Themen (Stationen): kurz erklärt, Grafik, Merksatz, Prüfungsfalle
     Üben     – alle Aufgaben mit Filtern, gemischte Runde, Fehler wiederholen
     (Karteikarten: 70-cards.js · Probeklausur: 60-exam.js)
   ===================================================================== */

/* Auswahlreihe aus Knöpfen, die umbricht statt seitlich zu scrollen */
function choiceRow(label, opts, value, onChange) {
  const row = h('div', { class: 'choice', role: 'group', 'aria-label': label });
  const paint = v => $$('button', row).forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  opts.forEach(([v, l]) => row.appendChild(h('button', { type: 'button', 'data-v': String(v), onclick: () => { paint(v); onChange(v); } }, l)));
  paint(value);
  return h('div', { class: 'choicewrap' }, label ? h('div', { class: 'lab' }, label) : null, row);
}
const teilOpts = (all = 'Alle') => [['all', all]].concat(DATA.teile.map(t => [t.id, 'Teil ' + t.nr]));

/* ---------- Start ---------- */
route(/^\/$/, main => {
  const c = allStats();
  main.appendChild(h('p', { class: 'eyebrow' }, CFG.eyebrow));
  main.appendChild(h('h1', null, CFG.fach, h('span', { class: 'sub' }, 'interaktiv lernen.')));
  main.appendChild(h('p', { class: 'tag' }, CFG.intro));
  if (ST.last && ST.last.href) main.appendChild(h('a', { class: 'resume', href: ST.last.href }, h('span', { class: 'lab' }, 'Weiter, wo du warst'), h('b', { html: fmt(ST.last.label) }), h('span', { class: 'arr' }, '→')));

  const dueCards = cardPool({ ...cardCfg, mode: 'due', teil: 'all', kinds: Object.keys(CARD_KINDS), n: 9999 }).filter(id => itemState(id)).length;
  const lastExam = ST.exams[ST.exams.length - 1];
  const area = (href, cls, nr, title, desc, stat) => h('a', { class: 'area ' + cls, href }, h('span', { class: 'anr' }, nr), h('b', null, title), h('span', { class: 'adesc' }, desc), h('span', { class: 'astat' }, stat));
  main.appendChild(h('div', { class: 'areas' },
    area('#/lernen', 'a1', '1', 'Lernen', 'Themen kurz erklärt – mit Beispiel, Merksatz und Prüfungsfalle.', c.seen + ' / ' + c.st + ' Themen gelesen'),
    area('#/karten', 'a2', '2', 'Karteikarten', 'Frage lesen, umdrehen, ehrlich bewerten.', dueCards ? dueCards + ' Karten fällig' : deck().length + ' Karten'),
    area('#/ueben', 'a3', '3', 'Üben', 'Interaktive Aufgaben mit sofortigem Feedback.', c.ok + ' / ' + c.ex + ' richtig' + (c.bad ? ' · ' + c.bad + ' Fehler offen' : '')),
    area('#/klausur', 'a4', '4', 'Probeklausur', CFG.klausurName + ' · ' + CFG.klausurKurz + '.', ST.examRun ? 'läuft – fortsetzen' : lastExam ? 'zuletzt ' + pct(lastExam.pts, lastExam.max) + ' % · Note ' + grade(pct(lastExam.pts, lastExam.max)) : 'noch nicht geschrieben')));

  main.appendChild(h('div', { class: 'sechead' }, 'Dein Fortschritt'));
  main.appendChild(h('div', { class: 'kpis' },
    h('div', { class: 'kpi' }, h('b', null, c.done + ' / ' + c.st), h('span', null, 'Themen beherrscht')),
    h('div', { class: 'kpi' }, h('b', { class: 'ok' }, c.ok), h('span', null, 'Aufgaben richtig')),
    h('div', { class: 'kpi' }, h('b', { class: 'bad' }, c.bad), h('span', null, 'Aufgaben falsch')),
    h('div', { class: 'kpi' }, h('b', null, c.open), h('span', null, 'noch offen'))));
  if (c.bad) main.appendChild(h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn primary', href: '#/runde/fehler' }, '↺ Fehler wiederholen (' + c.bad + ')')));
  main.appendChild(learnMap());

  main.appendChild(h('div', { class: 'teilgrid' }, DATA.teile.map(t => {
    const z = teilStats(t.id);
    return h('div', { class: 'card teilcard' }, h('div', { class: 'teilnr' }, 'Teil ' + t.nr), h('h3', null, t.title),
      h('div', { class: 'barlbl' }, h('span', null, 'Aufgaben'), h('span', null, z.ok + ' ✓ · ' + z.bad + ' ✗ · ' + z.open + ' offen')), exBar(z),
      h('div', { class: 'barlbl' }, h('span', null, 'Themen'), h('span', null, z.done + ' beherrscht · ' + z.seen + '/' + z.n + ' gelesen')), bar([[z.done / z.n, 's'], [(z.seen - z.done) / z.n, 'x']]),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('a', { class: 'btn sm', href: '#/lernen#' + t.id }, 'Lernen'), h('a', { class: 'btn sm', href: '#/runde/teil/' + t.id }, 'Üben')));
  })));

  const hard = DATA.stations.filter(s => { const z = stStats(s.id); return z.hard && !z.done; });
  const done = DATA.stations.filter(s => stStats(s.id).done);
  main.appendChild(h('div', { class: 'sechead' }, 'Schwierige Themen'));
  main.appendChild(hard.length ? h('div', { class: 'card' }, hard.map(s => { const z = stStats(s.id); return h('div', { class: 'weak' }, h('a', { class: 'nm', href: '#/station/' + s.id }, s.title), z.bad ? h('span', { class: 'pill r' }, z.bad + ' ✗') : h('span', { class: 'pill u' }, '⚑'), z.n ? h('a', { class: 'btn sm', href: '#/runde/st/' + s.id }, 'üben') : null); }))
    : h('p', { class: 'muted small' }, 'Noch nichts markiert. Falsch gelöste Aufgaben und Themen, die du als „Schwierig“ markierst, landen hier.'));
  main.appendChild(h('div', { class: 'sechead' }, 'Beherrscht'));
  main.appendChild(done.length ? h('div', { class: 'chips' }, done.map(s => h('a', { class: 'chip ok', href: '#/station/' + s.id }, '✓ ' + s.title)))
    : h('p', { class: 'muted small' }, 'Ein Thema gilt als beherrscht, wenn alle seine Aufgaben zuletzt richtig waren oder du es als „Verstanden“ markierst.'));

  main.appendChild(h('details', { class: 'card backup', style: { marginTop: '28px' } }, h('summary', null, 'Fortschritt sichern oder übertragen'),
    h('p', { class: 'small muted' }, 'Alles liegt lokal im Browser. Für Backup oder Gerätewechsel exportieren und auf dem anderen Gerät importieren.' + (memOnly ? ' Achtung: Speichern ist in diesem Browser blockiert – nichts bleibt erhalten.' : '')),
    h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: exportState }, '⇩ Export'),
      (() => { const f = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden' }); f.addEventListener('change', () => f.files[0] && importState(f.files[0], render)); return h('label', { class: 'btn sm' }, '⇧ Import', f); })(),
      h('button', { class: 'btn sm ghost', type: 'button', onclick: () => { ask('Gesamten Lernfortschritt in diesem Browser löschen?', () => { ST = freshState(); save(); render(); }); } }, 'Zurücksetzen'))));
});

/* ---------- Lernen: Themenübersicht ---------- */
function stBadge(sid) {
  const z = stStats(sid);
  if (z.done) return h('span', { class: 'pill s' }, '✓ beherrscht');
  if (z.hard) return h('span', { class: 'pill u' }, '⚑ schwierig');
  if (z.seen) return h('span', { class: 'pill' }, 'gelesen');
  return h('span', { class: 'pill n0' }, 'neu');
}
route(/^\/lernen$/, main => {
  crumb('Lernen');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Bereich 1 · Lerninhalte'));
  main.appendChild(h('h1', null, 'Lernen'));
  main.appendChild(h('p', { class: 'tag' }, 'Jedes Thema in kleinen Abschnitten: kurz erklärt, das Wichtigste, Beispiel, Merksatz und typische Prüfungsfalle. Danach direkt üben.'));
  main.appendChild(h('div', { class: 'row', style: { marginTop: '14px' } }, h('a', { class: 'btn', href: '#/spick' }, '☰ Spickzettel – alles kompakt')));
  main.appendChild(learnMap());
  DATA.teile.forEach(t => {
    const z = teilStats(t.id);
    main.appendChild(h('h2', { id: t.id }, h('span', { class: 'teilkick' }, 'Teil ' + t.nr), t.title));
    main.appendChild(h('p', { class: 'muted small' }, t.lead + ' · ' + z.seen + '/' + z.n + ' gelesen'));
    main.appendChild(h('div', { class: 'stlist' }, stationsOf(t.id).map((s, i) => {
      const zz = stStats(s.id);
      return h('a', { class: 'stitem' + (zz.done ? ' s' : zz.hard ? ' u' : ''), href: '#/station/' + s.id },
        h('span', { class: 'stnum' }, i + 1), h('span', { class: 't' }, h('b', null, s.title), h('span', null, zz.n ? zz.ok + '/' + zz.n + ' Aufgaben richtig' : (s.ref || ''))), stBadge(s.id));
    })));
  });
  const anchor = location.hash.split('#')[2];
  if (anchor) setTimeout(() => { const el = document.getElementById(anchor); if (el) el.scrollIntoView(); }, 30);
});

/* Querverweise: eigene Angabe (siehe) + Themen, die gemeinsame Aufgaben haben */
function related(s) {
  const out = [];
  const add = id => { if (id && id !== s.id && !out.includes(id) && stationById(id)) out.push(id); };
  (s.siehe || []).forEach(add);
  Object.values(DATA.ex).forEach(x => { const ids = [x.st, ...(x.also || [])]; if (ids.includes(s.id)) ids.forEach(add); });
  DATA.klausur.forEach(k => { if ((k.st || []).includes(s.id)) k.st.forEach(add); });
  return out.slice(0, 6);
}

/* ---------- Lernen: ein Thema ---------- */
route(/^\/station\/([\w-]+)$/, (main, id) => {
  const s = stationById(id);
  if (!s) { main.appendChild(h('p', null, 'Thema nicht gefunden.')); return; }
  markSeen(s.id);
  const t = teilById(s.teil), list = stationsOf(s.teil), idx = list.indexOf(s);
  crumb(['Lernen', '#/lernen'], ['Teil ' + t.nr, '#/lernen#' + t.id], 'Thema ' + (idx + 1) + '/' + list.length);
  remember('#/station/' + s.id, 'Lernen · ' + s.title);
  main.appendChild(h('div', { class: 'a-head' }, h('div', { class: 'a-num' }, idx + 1), h('div', null, h('div', { class: 'ey' }, 'Teil ' + t.nr + (s.ref ? ' · ' + s.ref : '')), h('h1', null, s.title))));
  if (s.worum) main.appendChild(h('section', { class: 'lsec kurz' }, h('div', { class: 'lbl' }, 'Kurz erklärt'), h('div', { html: [].concat(s.worum).map(p => '<p>' + fmt(p) + '</p>').join('') })));
  (s.g ? [].concat(s.g) : []).forEach(gid => main.appendChild(renderGraphic(gid)));
  main.appendChild(h('section', { class: 'lsec kern' }, h('div', { class: 'lbl' }, 'Das Wichtigste'), h('div', { html: ul(s.safe) })));
  (s.blocks || []).filter(b => b.k !== 'warn').forEach(b => main.appendChild(h('section', { class: 'lsec ' + (b.k === 'bsp' ? 'bsp' : 'ref') }, h('div', { class: 'lbl' }, b.h || (b.k === 'bsp' ? 'Beispiel' : 'Zum Nachschlagen')), h('div', { html: b.html ? b.html : fmt(b.t || '') }))));
  if (s.merke) main.appendChild(h('section', { class: 'lsec merke' }, h('div', { class: 'lbl' }, 'Merksatz'), h('p', { html: fmt(s.merke) })));
  const fallen = [].concat(s.falle || []).map(f => fmt(f)).concat((s.blocks || []).filter(b => b.k === 'warn').map(b => (b.h ? '<b>' + esc(b.h) + ':</b> ' : '') + (b.html || fmt(b.t || ''))));
  if (fallen.length) main.appendChild(h('section', { class: 'lsec falle' }, h('div', { class: 'lbl' }, 'Typische Prüfungsfalle'), h('div', { html: fallen.length > 1 ? '<ul>' + fallen.map(f => '<li>' + f + '</li>').join('') + '</ul>' : '<p>' + fallen[0] + '</p>' })));
  if (s.verben && s.verben.length) main.appendChild(h('details', { class: 'lsec verben' }, h('summary', null, 'Formulierungshilfen für die Klausur (' + s.verben.length + ')'),
    h('p', { class: 'small muted' }, 'Fachbegriff + erklärender Halbsatz mit präzisem Verb.'), s.verben.map(([v, satz]) => h('div', { class: 'vitem', html: '<span class="vb">' + esc(v) + '</span> ' + fmt(satz) }))));
  const rel = related(s);
  if (rel.length) main.appendChild(h('section', { class: 'lsec siehe' }, h('div', { class: 'lbl' }, 'Hängt zusammen mit'), h('div', { class: 'chips' }, rel.map(rid => h('a', { class: 'chip', href: '#/station/' + rid }, stationById(rid).title)))));

  // Aktionen: üben, Karten, Selbsteinschätzung
  const exs = stExercises(s.id), z = stStats(s.id), nk = deck().filter(c => c.st === s.id).length;
  const act = h('section', { class: 'stact' });
  act.appendChild(h('div', { class: 'row' },
    exs.length ? h('a', { class: 'btn primary', href: '#/runde/st/' + s.id }, 'Jetzt üben (' + exs.length + ')') : null,
    nk ? h('a', { class: 'btn', href: '#/karten/st/' + s.id }, 'Karteikarten (' + nk + ')') : null,
    (s.sims || []).map(sid => { const sm = SIMS.find(q => q.id === sid); return sm ? h('a', { class: 'btn', href: '#/sim/' + sid }, '▶ ' + sm.t) : null; })));
  if (exs.length) act.appendChild(h('div', { class: 'small muted', style: { marginTop: '8px' } }, z.ok + ' richtig · ' + z.bad + ' falsch · ' + z.open + ' offen'));
  const conf = h('div', { class: 'conf' }, h('span', { class: 'small muted' }, 'Wie sitzt das Thema?'));
  const paintConf = () => {
    $$('button', conf).forEach(b => b.remove());
    const c = stState(s.id).conf;
    conf.appendChild(h('button', { type: 'button', class: 'btn sm' + (c === 'sitzt' ? ' on-s' : ''), 'aria-pressed': c === 'sitzt' ? 'true' : 'false', onclick: () => { setConf(s.id, 'sitzt'); paintConf(); updateProgressPill(); } }, '✓ Verstanden'));
    conf.appendChild(h('button', { type: 'button', class: 'btn sm' + (c === 'unsicher' ? ' on-u' : ''), 'aria-pressed': c === 'unsicher' ? 'true' : 'false', onclick: () => { setConf(s.id, 'unsicher'); paintConf(); } }, '⚑ Schwierig'));
  };
  paintConf(); act.appendChild(conf);
  main.appendChild(act);
  if (s.klausur) main.appendChild(h('p', { class: 'small muted' }, 'Kommt in der ' + CFG.klausurName + ' vor: ', s.klausur.map(n => h('a', { href: '#/klausur', style: { marginRight: '8px' } }, 'Aufgabe ' + n))));
  if (exs.length) {
    main.appendChild(h('details', { class: 'exdet' }, h('summary', null, 'Alle Aufgaben zu diesem Thema'), h('div', { class: 'exlist' }, exs.map(x => exItem(x)))));
  }
  const prev = list[idx - 1], next = list[idx + 1];
  main.appendChild(h('div', { class: 'pager' }, prev ? h('a', { class: 'btn', href: '#/station/' + prev.id }, '← ' + prev.title) : h('a', { class: 'btn ghost', href: '#/lernen' }, '← Übersicht'), next ? h('a', { class: 'btn', href: '#/station/' + next.id }, next.title + ' →') : h('a', { class: 'btn', href: '#/lernen' }, 'Zur Übersicht')));
});

/* ---------- Spickzettel (Teil von Lernen) ---------- */
route(/^\/spick$/, main => {
  crumb(['Lernen', '#/lernen'], 'Spickzettel');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Alles kompakt'));
  main.appendChild(h('h1', null, 'Spickzettel'));
  const q = h('input', { type: 'search', class: 'search', placeholder: CFG.spickPlaceholder, 'aria-label': 'Spickzettel filtern' });
  main.appendChild(h('div', { style: { margin: '18px 0' } }, q));
  const sp = h('div', { class: 'spick' });
  DATA.teile.forEach(t => {
    sp.appendChild(h('h2', null, 'Teil ' + t.nr + ' · ' + t.title));
    (DATA.spick[t.id] || []).forEach(g => { sp.appendChild(h('h3', null, g.h)); sp.appendChild(h('div', { html: ul(g.items) })); });
  });
  CFG.spickTables.forEach(tb => {
    sp.appendChild(h('h2', null, tb.h));
    sp.appendChild(h('div', { class: 'tblwrap', html: '<table class="t"><tr>' + tb.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr>' +
      DATA[tb.data].map(r => '<tr class="srow">' + r.map((v, i) => '<td data-l="' + esc(tb.cols[i]) + '">' + (i === 0 && tb.code ? '<code>' + esc(v) + '</code>' : fmt(v)) + '</td>').join('') + '</tr>').join('') + '</table>' }));
  });
  main.appendChild(sp);
  q.addEventListener('input', () => {
    const v = norm(q.value);
    $$('li, tr.srow', sp).forEach(li => { const hit = !v || norm(li.textContent).includes(v); li.style.display = hit ? '' : 'none'; });
  });
});

/* ---------- Üben: Übersicht ---------- */
const uebCfg = { teil: 'all', lvl: 0, status: 'all' };
route(/^\/ueben$/, main => {
  crumb('Üben');
  const c = allStats();
  main.appendChild(h('p', { class: 'eyebrow' }, 'Bereich 3 · Übungen'));
  main.appendChild(h('h1', null, 'Üben'));
  main.appendChild(h('p', { class: 'tag' }, c.ex + ' Aufgaben zum Anklicken, Ziehen und Zuordnen – jede mit sofortigem Feedback und kurzer Begründung.'));
  main.appendChild(h('div', { class: 'quick' },
    h('a', { class: 'qbtn primary', href: '#/runde/mix' }, h('b', null, '▶ Gemischte Runde'), h('span', null, '10 Aufgaben: fällige zuerst, dann neue')),
    h('a', { class: 'qbtn' + (c.bad ? '' : ' dim'), href: c.bad ? '#/runde/fehler' : '#/ueben' }, h('b', null, '↺ Fehler wiederholen'), h('span', null, c.bad ? c.bad + ' zuletzt falsch gelöst' : 'gerade keine offenen Fehler')),
    h('a', { class: 'qbtn', href: '#/sim' }, h('b', null, '⚙ Interaktive Abläufe'), h('span', null, CFG.simsKurz)),
    h('a', { class: 'qbtn', href: '#/paare' }, h('b', null, '⇄ Paare finden'), h('span', null, 'Begriff und Erklärung antippen'))));

  main.appendChild(h('div', { class: 'sechead' }, 'Alle Aufgaben'));
  const filt = h('div', { class: 'filters card' });
  const box = h('div');
  filt.appendChild(choiceRow('Thema', teilOpts(), uebCfg.teil, v => { uebCfg.teil = v; paint(); }));
  filt.appendChild(choiceRow('Schwierigkeit', [[0, 'Alle'], [1, '● Grundlagen'], [2, '●● Anwenden'], [3, '●●● Prüfung']], uebCfg.lvl, v => { uebCfg.lvl = +v; paint(); }));
  filt.appendChild(choiceRow('Status', [['all', 'Alle'], ['open', 'Offen'], ['bad', 'Falsch'], ['ok', 'Richtig']], uebCfg.status, v => { uebCfg.status = v; paint(); }));
  const startF = h('button', { type: 'button', class: 'btn primary' });
  filt.appendChild(h('div', { class: 'row', style: { marginTop: '6px' } }, startF));
  main.appendChild(filt); main.appendChild(box);
  function sel() { return practiceEx().filter(x => (uebCfg.teil === 'all' || teilOfEx(x) === uebCfg.teil) && (!uebCfg.lvl || lvlOf(x) === uebCfg.lvl) && (uebCfg.status === 'all' || exStatus(x.id) === uebCfg.status)); }
  function paint() {
    const xs = sel();
    startF.textContent = xs.length ? 'Diese ' + Math.min(xs.length, 15) + ' als Runde starten' : 'Keine Aufgaben für diese Auswahl';
    startF.disabled = !xs.length;
    startF.onclick = () => startRound(shuffle(xs).sort((a, b) => lvlOf(a) - lvlOf(b)).slice(0, 15).map(x => x.id), 'Auswahl');
    box.innerHTML = '';
    DATA.teile.forEach(t => {
      const sts = stationsOf(t.id).map(s => [s, xs.filter(x => x.st === s.id)]).filter(([, l]) => l.length);
      if (!sts.length) return;
      box.appendChild(h('h2', null, h('span', { class: 'teilkick' }, 'Teil ' + t.nr), t.title));
      sts.forEach(([s, l]) => box.appendChild(h('div', { class: 'exgroup' }, h('div', { class: 'exghead' }, h('a', { href: '#/station/' + s.id }, s.title), h('span', { class: 'small muted' }, l.length)), h('div', { class: 'exlist' }, l.map(x => exItem(x))))));
    });
  }
  paint();
});

/* ---------- Eine Aufgabe ---------- */
route(/^\/ex\/([\w-]+)$/, (main, id) => {
  const x = DATA.ex[id];
  if (!x) { main.appendChild(h('p', null, 'Aufgabe nicht gefunden.')); return; }
  const st = stationById(x.st), t = teilById(st.teil);
  if (x.klausur) crumb(['Klausur', '#/klausur'], x.title.split(':')[0]);
  else crumb(['Üben', '#/ueben'], ['Teil ' + t.nr, '#/ueben'], st.title);
  if (!x.klausur) remember('#/ex/' + x.id, 'Üben · ' + plain(x.title));
  const sibs = x.klausur ? [] : stExercises(x.st), i = sibs.indexOf(x), nx = sibs[i + 1];
  main.appendChild(exerciseView(x, nx ? { next: () => go('#/ex/' + nx.id), nextLabel: 'Nächste Aufgabe zum Thema →' } : {}));
  main.appendChild(h('div', { class: 'row' }, h('a', { class: 'btn sm ghost', href: '#/station/' + x.st }, '↩ Thema: ' + st.title), nx ? h('a', { class: 'btn sm ghost', href: '#/ex/' + nx.id }, 'überspringen →') : null));
});

/* ---------- Runde: mehrere Aufgaben hintereinander ---------- */
let RUNDE = null;
function startRound(ids, title) { RUNDE = { ids, i: 0, res: [], title }; go('#/runde'); }
function mixPool(teil, n = 10) {
  const xs = practiceEx().filter(x => teil === 'all' || teilOfEx(x) === teil);
  const due = shuffle(xs.filter(x => isDue(itemState(x.id)))).sort((a, b) => itemState(a.id).box - itemState(b.id).box);
  const neu = shuffle(xs.filter(x => !itemState(x.id))).sort((a, b) => lvlOf(a) - lvlOf(b));
  const ids = due.concat(neu).slice(0, n);
  return (ids.length ? ids : shuffle(xs).slice(0, n)).map(x => x.id);
}
route(/^\/runde\/mix$/, () => startRound(mixPool('all'), 'Gemischte Runde'));
route(/^\/runde\/teil\/(\w+)$/, (main, t) => startRound(mixPool(t), 'Teil ' + teilById(t).nr));
route(/^\/runde\/st\/([\w-]+)$/, (main, sid) => startRound(stExercises(sid).sort((a, b) => lvlOf(a) - lvlOf(b)).map(x => x.id), stationById(sid).title));
route(/^\/runde\/fehler$/, () => { const ids = fehlerIds(); if (!ids.length) { toast('Keine offenen Fehler – stark!'); go('#/ueben'); return; } startRound(shuffle(ids).slice(0, 15), 'Fehler wiederholen'); });
route(/^\/quiz.*$/, () => go('#/ueben')); // alte Links
route(/^\/runde$/, main => {
  if (!RUNDE || !RUNDE.ids.length) { go('#/ueben'); return; }
  const Q = RUNDE;
  crumb(['Üben', '#/ueben'], Q.title + ' · ' + Math.min(Q.i + 1, Q.ids.length) + '/' + Q.ids.length);
  main.appendChild(h('div', { class: 'qprog', 'aria-hidden': 'true' }, Q.ids.map((_, i) => h('i', { class: i < Q.res.length && Q.res[i] != null ? (Q.res[i] >= 1 ? 'ok' : Q.res[i] > 0 ? 'part' : 'bad') : i === Q.i ? 'cur' : '' }))));
  if (Q.i >= Q.ids.length) {
    const ok = Q.res.filter(q => q >= 1).length, part = Q.res.filter(q => q > 0 && q < 1).length, bad = Q.res.length - ok - part;
    main.appendChild(h('h1', null, 'Runde geschafft.'));
    main.appendChild(h('div', { class: 'kpis', style: { marginTop: '16px' } }, h('div', { class: 'kpi' }, h('b', { class: 'ok' }, ok), h('span', null, 'richtig')), h('div', { class: 'kpi' }, h('b', { class: 'part' }, part), h('span', null, 'fast')), h('div', { class: 'kpi' }, h('b', { class: 'bad' }, bad), h('span', null, 'falsch'))));
    main.appendChild(h('div', { class: 'exlist', style: { marginTop: '18px' } }, Q.ids.map(id => exItem(DATA.ex[id], { st: true }))));
    const wrong = Q.ids.filter((_, i) => !(Q.res[i] >= 1));
    main.appendChild(h('div', { class: 'row', style: { marginTop: '18px' } }, wrong.length ? h('button', { type: 'button', class: 'btn primary', onclick: () => startRound(shuffle(wrong), 'Nachholen') }, 'Falsche nochmal (' + wrong.length + ')') : null, h('a', { class: 'btn', href: '#/runde/mix' }, 'Neue Runde'), h('a', { class: 'btn ghost', href: '#/ueben' }, 'Zur Übersicht')));
    return;
  }
  const x = DATA.ex[Q.ids[Q.i]];
  main.appendChild(exerciseView(x, { round: true, onResult: q => { Q.res[Q.i] = q; }, next: () => { if (Q.res[Q.i] == null) Q.res[Q.i] = 0; Q.i++; render(); }, nextLabel: Q.i + 1 < Q.ids.length ? 'Nächste Aufgabe →' : 'Zur Auswertung →' }));
  main.appendChild(h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { if (Q.res[Q.i] == null) { Q.res[Q.i] = 0; record(x.id, 0); } Q.i++; render(); } }, 'Weiß ich nicht → weiter'), h('span', { class: 'spacer' }), h('a', { class: 'btn sm ghost', href: '#/ueben' }, 'Runde beenden')));
});
