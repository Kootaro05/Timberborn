/* =====================================================================
   60-exam.js · Prüfungsmodus: Nachbildung der Übungsklausur 30.11.2026
   Theorie A1–A15 (120 min) → Praxis A16–A18 (30 min) → Auswertung mit
   Gegenüberstellung zur Musterlösung und Selbstbewertung nach Punkteraster.
   ===================================================================== */
const DUR = { theorie: 120 * 60000, praxis: 30 * 60000 };
const kTasks = ph => DATA.klausur.filter(k => k.teil === ph);
const kMax = ph => (ph ? kTasks(ph) : DATA.klausur).reduce((s, k) => s + k.pts, 0);
function remaining() { const R = ST.examRun; return R && DUR[R.phase] ? DUR[R.phase] - (Date.now() - R.phaseStart) : 0; }
function mmss(ms) { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

function advancePhase(auto) {
  const R = ST.examRun; if (!R) return;
  if (R.phase === 'theorie') { R.phase = 'praxis'; R.phaseStart = Date.now(); R.cur = kTasks('praxis')[0].nr; }
  else if (R.phase === 'praxis') { R.phase = 'review'; R.score = R.score || {}; }
  save();
  if (auto) toast(R.phase === 'praxis' ? '⏰ Theoriezeit abgelaufen – weiter mit der Praxis.' : '⏰ Praxiszeit abgelaufen – Auswertung.', 3500);
  go(R.phase === 'review' ? '#/klausur/auswertung' : '#/klausur/run');
}
setInterval(() => {
  const R = ST.examRun;
  if (!R || !DUR[R.phase]) return;
  const rem = remaining();
  $$('.clock').forEach(c => { c.textContent = mmss(rem); c.classList.toggle('warn', rem < 5 * 60000); });
  updateTimerPill();
  if (rem <= 0) advancePhase(true);
}, 1000);
function updateTimerPill() {
  let pill = $('#timerpill');
  const R = ST.examRun, onRun = location.hash.startsWith('#/klausur/run');
  if (!R || !DUR[R.phase] || onRun) { if (pill) pill.remove(); return; }
  if (!pill) { pill = h('a', { id: 'timerpill', class: 'timerpill', href: '#/klausur/run' }); document.body.appendChild(pill); }
  const rem = remaining();
  pill.textContent = '⏱ ' + (R.phase === 'theorie' ? 'Theorie ' : 'Praxis ') + mmss(rem) + ' → zurück';
  pill.classList.toggle('warn', rem < 5 * 60000);
}

route(/^\/klausur$/, main => {
  crumb('Probeklausur');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Bereich 4 · Probeklausur'));
  main.appendChild(h('h1', null, 'Probeklausur', h('span', { class: 'sub' }, CFG.klausurName)));
  main.appendChild(h('p', { class: 'tag', html: fmt('150 Minuten wie im Kabinett: **120 min Theorie** (A1–A15, ' + kMax('theorie') + ' Pkt) und **30 min Windows-Fallstudie** (A16–A18, ' + kMax('praxis') + ' Pkt). Stichpunkte tippen, danach Gegenüberstellung mit der Musterlösung und Selbstbewertung nach Punkteraster.') }));
  const R = ST.examRun;
  const box = h('div', { class: 'card', style: { marginTop: '22px' } });
  if (R) {
    box.appendChild(h('h3', null, R.phase === 'review' ? 'Auswertung offen' : 'Klausur läuft – Phase ' + (R.phase === 'theorie' ? 'Theorie' : 'Praxis')));
    box.appendChild(h('div', { class: 'row' }, h('a', { class: 'btn primary', href: R.phase === 'review' ? '#/klausur/auswertung' : '#/klausur/run' }, 'Fortsetzen'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { ask('Laufende Klausur verwerfen?', () => { ST.examRun = null; save(); render(); }) } }, 'Verwerfen')));
  } else {
    box.appendChild(h('h3', null, 'Bereit?'));
    box.appendChild(h('div', { html: ul(['Der Timer läuft weiter, auch wenn du die Seite verlässt oder neu lädst.', 'Antworten werden laufend gespeichert.', 'In der Praxis hakst du ab, was du in der VM erledigt hättest, und notierst Begründungen.', 'Faustregel: Fachbegriff + erklärender Halbsatz ≈ 1 Punkt.']) }));
    box.appendChild(h('button', { type: 'button', class: 'btn primary', onclick: () => { ST.examRun = { phase: 'theorie', startedAt: Date.now(), phaseStart: Date.now(), ans: {}, checks: {}, cur: 1 }; save(); go('#/klausur/run'); } }, '▶ Klausur starten (150 min)'));
  }
  main.appendChild(box);
  examHistory(main);
  main.appendChild(h('div', { class: 'sechead' }, 'Aufgaben einzeln üben'));
  [['theorie', 'Theorie'], ['praxis', 'Praxis (Windows-Fallstudie)']].forEach(([ph, l]) => {
    main.appendChild(h('h3', null, l));
    main.appendChild(h('div', { class: 'exlist' }, kTasks(ph).map(k => h('a', { class: 'exitem', href: '#/ex/kA' + k.nr }, statusMark('kA' + k.nr), h('span', { class: 'nm' }, h('span', null, 'A' + k.nr + ' · ' + k.short), h('span', { class: 'sub' }, k.pts + ' Punkte · mit Punkteraster')), h('span', { class: 'arr' }, '→')))));
  });
});
route(/^\/klausur\/aufgabe\/(\d+)$/, (main, n) => go('#/ex/kA' + n));

route(/^\/klausur\/run$/, main => {
  const R = ST.examRun;
  if (!R) { go('#/klausur'); return; }
  if (R.phase === 'review') { go('#/klausur/auswertung'); return; }
  if (remaining() <= 0) { advancePhase(true); return; }
  const tasks = kTasks(R.phase);
  if (!tasks.some(k => k.nr === R.cur)) R.cur = tasks[0].nr;
  const k = DATA.klausur.find(z => z.nr === R.cur);
  main.appendChild(h('div', { class: 'examhead' }, h('div', null, h('p', { class: 'eyebrow', style: { margin: 0 } }, R.phase === 'theorie' ? 'Theorieteil · 120 min' : 'Fallstudie Windows Server · 30 min'), h('div', { class: 'clock' }, mmss(remaining()))),
    h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn dark', onclick: () => { ask(R.phase === 'theorie' ? 'Theorie abgeben und zur Praxis wechseln?' : 'Praxis abgeben und zur Auswertung?', () => advancePhase(false)); } }, R.phase === 'theorie' ? 'Theorie abgeben →' : 'Abgeben → Auswertung')));
  const isDone = t => (R.ans[t.nr] || '').trim() || (R.checks[t.nr] || []).length;
  const doneN = tasks.filter(isDone).length;
  crumb(['Probeklausur', '#/klausur'], (R.phase === 'theorie' ? 'Theorie' : 'Praxis') + ' · A' + k.nr + ' · ' + doneN + '/' + tasks.length + ' bearbeitet');
  main.appendChild(h('div', { class: 'small muted', style: { margin: '10px 0 4px' } }, h('span', { class: 'donecnt' }, doneN + ' von ' + tasks.length + ' Aufgaben bearbeitet · '), h('span', { class: 'legend done' }), ' bearbeitet ', h('span', { class: 'legend' }), ' offen'));
  main.appendChild(h('div', { class: 'tasknav', role: 'tablist' }, tasks.map(t => h('button', { type: 'button', class: ((R.ans[t.nr] || '').trim() || (R.checks[t.nr] || []).length ? 'done' : '') + (t.nr === R.cur ? ' cur' : ''), onclick: () => { R.cur = t.nr; save(); render(); }, 'aria-label': 'Aufgabe ' + t.nr }, t.nr))));
  const ta = h('textarea', { class: 'ans', style: { minHeight: R.phase === 'praxis' ? '120px' : '260px' }, placeholder: R.phase === 'praxis' ? 'Begründungen / Notizen für die Antwortdatei …' : '- Fachbegriff: erklärender Halbsatz\n- …' });
  ta.value = R.ans[k.nr] || '';
  let tmr; ta.addEventListener('input', () => { R.ans[k.nr] = ta.value; clearTimeout(tmr); tmr = setTimeout(save, 400); liveDone(); });
  // Übersicht bearbeitet/offen sofort mitführen
  function liveDone() {
    const n = tasks.filter(isDone).length;
    const cb = $$('.tasknav button', main).find(b => b.textContent === String(k.nr)); if (cb) cb.classList.toggle('done', !!isDone(k));
    const cnt = $('.donecnt', main); if (cnt) cnt.textContent = n + ' von ' + tasks.length + ' Aufgaben bearbeitet · ';
    crumb(['Probeklausur', '#/klausur'], 'A' + k.nr + ' · ' + n + '/' + tasks.length + ' bearbeitet');
  }
  onLeave(() => { R.ans[k.nr] = ta.value; save(); });
  const card = h('section', { class: 'exframe' }, h('div', { class: 'exmeta' }, h('span', { class: 'pill n' }, 'Aufgabe ' + k.nr), h('span', null, k.pts + ' Punkte')), h('div', { class: 'qtext', html: fmt(k.q) }), exContext(k));
  if (k.steps) {
    const chk = R.checks[k.nr] || (R.checks[k.nr] = []);
    card.appendChild(h('h4', null, 'Erledigt in der VM (abhaken, Screenshot nicht vergessen):'));
    card.appendChild(h('div', { class: 'rubric' }, k.steps.map((s, i) => { const cb = h('input', { type: 'checkbox', checked: chk.includes(i) }); cb.addEventListener('change', () => { const a = R.checks[k.nr]; cb.checked ? a.push(i) : a.splice(a.indexOf(i), 1); save(); }); return h('label', null, cb, h('span', { html: fmt(s) })); })));
  }
  card.appendChild(ta);
  const idx = tasks.indexOf(k);
  card.appendChild(h('div', { class: 'exactions' }, idx > 0 ? h('button', { type: 'button', class: 'btn', onclick: () => { R.cur = tasks[idx - 1].nr; save(); render(); } }, '← A' + tasks[idx - 1].nr) : null, h('span', { class: 'spacer' }), idx < tasks.length - 1 ? h('button', { type: 'button', class: 'btn primary', onclick: () => { R.cur = tasks[idx + 1].nr; save(); render(); } }, 'A' + tasks[idx + 1].nr + ' →') : null));
  main.appendChild(card);
  main.appendChild(h('p', { class: 'small muted' }, 'Tipp: Unklare Aufgaben erst überspringen, Punkte zuerst dort holen, wo du sicher bist.'));
  setTimeout(() => ta.focus({ preventScroll: true }), 50);
});

route(/^\/klausur\/auswertung$/, main => {
  const R = ST.examRun;
  if (!R) { go('#/klausur'); return; }
  if (R.phase !== 'review') { go('#/klausur/run'); return; }
  R.score = R.score || {};
  const ptsOf = k => Math.min(k.pts, (R.score[k.nr] || []).reduce((s, i) => s + k.rubric[i][1], 0));
  const sum = ph => kTasks(ph).reduce((s, k) => s + ptsOf(k), 0);
  const head = h('div', { class: 'card examsticky' });
  const overview = h('div', { class: 'overview' });
  const paintHead = () => {
    head.innerHTML = '';
    const tot = sum('theorie') + sum('praxis');
    head.appendChild(h('div', { class: 'row' }, h('div', null, h('div', { class: 'stat' }, fmtNum(tot, 1) + ' / ' + kMax()), h('div', { class: 'statlbl' }, 'Theorie ' + fmtNum(sum('theorie'), 1) + '/' + kMax('theorie') + ' · Praxis ' + fmtNum(sum('praxis'), 1) + '/' + kMax('praxis') + ' · ' + Math.round(tot / kMax() * 100) + ' %')),
      h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn primary', onclick: finish }, 'Ergebnis speichern')));
    head.firstChild.firstChild.firstChild.after(h('div', { class: 'grade' }, 'Note ' + grade(pct(tot, kMax()))));
    overview.innerHTML = '';
    overview.appendChild(h('div', { class: 'tblwrap', html: '<table class="t ov"><tr><th>Aufgabe</th><th class="num">Punkte</th><th class="num">%</th></tr>' + DATA.klausur.map(k => { const p = ptsOf(k); return '<tr class="' + (p < k.pts * 0.6 ? 'weakrow' : '') + '"><td><a href="#a' + k.nr + '">A' + k.nr + ' · ' + esc(k.short) + '</a></td><td class="num">' + fmtNum(p, 1) + ' / ' + k.pts + '</td><td class="num">' + pct(p, k.pts) + '</td></tr>'; }).join('') + '</table>' }));
    overview.appendChild(weakTopicsBlock(DATA.klausur.map(k => ({ k, got: ptsOf(k) }))));
  };
  function finish() {
    const weak = [];
    DATA.klausur.forEach(k => { if (ptsOf(k) < k.pts / 2) (k.st || []).forEach(sid => { if (!weak.includes(sid)) weak.push(sid); }); });
    weak.forEach(sid => { const s = ST.stations[sid] || (ST.stations[sid] = {}); s.conf = 'unsicher'; s.t = Date.now(); });
    DATA.klausur.forEach(k => record('kA' + k.nr, ptsOf(k) >= k.pts * 0.8 ? 1 : ptsOf(k) >= k.pts / 2 ? 0.5 : 0));
    ST.exams.push({ date: Date.now(), th: sum('theorie'), pr: sum('praxis'), pts: sum('theorie') + sum('praxis'), max: kMax(), per: Object.fromEntries(DATA.klausur.map(k => [k.nr, ptsOf(k)])) });
    ST.examRun = null; save();
    toast(weak.length ? weak.length + ' Themen als „schwierig“ markiert.' : 'Gespeichert. Stark!', 3500);
    go('#/klausur');
  }
  crumb(['Probeklausur', '#/klausur'], 'Auswertung');
  main.appendChild(h('p', { class: 'eyebrow' }, 'Auswertung'));
  main.appendChild(h('h1', null, 'Vergleich & Selbstbewertung'));
  main.appendChild(h('p', { class: 'tag' }, 'Lies deine Antwort neben der Musterlösung und hake ehrlich ab, was du sinngemäß drin hast. Punkte, Note und Schwachstellen rechnen sofort mit. Aufgaben unter 50 % markieren ihre Themen als „schwierig“.'));
  main.appendChild(head);
  main.appendChild(h('details', { class: 'card ovcard', open: true }, h('summary', null, 'Übersicht: Punkte je Aufgabe und Schwachstellen'), overview));
  paintHead();
  DATA.klausur.forEach(k => {
    const sc = R.score[k.nr] || (R.score[k.nr] = []);
    const badge = h('span', { class: 'ptsbadge' }, fmtNum(ptsOf(k), 1) + ' / ' + k.pts);
    const rub = h('div', { class: 'rubric' }, k.rubric.map(([t, p], i) => {
      const cb = h('input', { type: 'checkbox', checked: sc.includes(i) });
      cb.addEventListener('change', () => { cb.checked ? sc.push(i) : sc.splice(sc.indexOf(i), 1); save(); badge.textContent = fmtNum(ptsOf(k), 1) + ' / ' + k.pts; paintHead(); });
      return h('label', null, cb, h('span', { html: fmt(t) }), h('span', { class: 'p' }, '+' + fmtNum(p, 1)));
    }));
    const done = (R.checks[k.nr] || []).map(i => k.steps[i]);
    main.appendChild(h('section', { class: 'exframe', id: 'a' + k.nr },
      h('div', { class: 'exmeta' }, h('span', { class: 'pill n' }, 'A' + k.nr), h('span', null, k.short), h('span', { class: 'spacer' }), badge),
      h('details', null, h('summary', { class: 'small muted', style: { cursor: 'pointer' } }, 'Aufgabenstellung'), h('div', { class: 'qtext', html: fmt(k.q) }), exContext(k)),
      h('div', { class: 'cmp', style: { marginTop: '10px' } },
        h('div', null, h('h4', null, 'Deine Antwort'), h('div', { class: 'yours' }, (R.ans[k.nr] || '').trim() || '— leer —'), done.length ? h('div', { class: 'small', html: '<b>Abgehakt:</b>' + ul(done) }) : null),
        h('div', null, h('h4', null, 'Musterlösung'), h('div', { class: 'musterl', html: musterHTML(k.muster) }))),
      h('h4', null, 'Punkteraster – was hast du sinngemäß?'), rub));
  });
});

/* Letztes Ergebnis mit Note und Schwachstellen + Verlauf */
function examHistory(main) {
  if (!ST.exams.length) return;
  const e = ST.exams[ST.exams.length - 1], p = pct(e.pts, e.max);
  main.appendChild(h('div', { class: 'sechead' }, 'Letztes Ergebnis'));
  main.appendChild(h('div', { class: 'card resultcard' }, h('div', { class: 'row' }, h('div', null, h('div', { class: 'stat' }, fmtNum(e.pts, 1) + ' / ' + e.max), h('div', { class: 'statlbl' }, 'Theorie ' + fmtNum(e.th, 1) + ' · Praxis ' + fmtNum(e.pr, 1) + ' · ' + p + ' % · ' + new Date(e.date).toLocaleDateString('de-DE'))), h('span', { class: 'spacer' }), h('div', { class: 'grade big' }, grade(p)))));
  if (e.per) main.appendChild(weakTopicsBlock(DATA.klausur.map(k => ({ k, got: e.per[k.nr] || 0 }))));
  if (ST.exams.length > 1) {
    main.appendChild(h('div', { class: 'sechead' }, 'Verlauf'));
    main.appendChild(h('div', { class: 'tblwrap', html: '<table class="t"><tr><th>Datum</th><th class="num">Theorie</th><th class="num">Praxis</th><th class="num">%</th><th class="num">Note</th></tr>' +
      ST.exams.slice().reverse().map(z => '<tr><td>' + new Date(z.date).toLocaleDateString('de-DE') + '</td><td class="num">' + fmtNum(z.th, 1) + '</td><td class="num">' + fmtNum(z.pr, 1) + '</td><td class="num">' + pct(z.pts, z.max) + '</td><td class="num">' + grade(pct(z.pts, z.max)) + '</td></tr>').join('') + '</table>' }));
  }
  main.appendChild(h('p', { class: 'small muted' }, 'Notenschlüssel geschätzt: ab 50 % bestanden (4,0), ab 95 % 1,0.'));
}
