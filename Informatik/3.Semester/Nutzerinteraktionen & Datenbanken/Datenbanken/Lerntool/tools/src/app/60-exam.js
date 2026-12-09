/* =====================================================================
   60-exam.js · Prüfungsmodus: Nachbildung der Klausur aus dem letzten Jahr
   6 Aufgaben in 80 Minuten → Auswertung mit Gegenüberstellung zur
   Musterlösung und Selbstbewertung nach Punkteraster.
   ===================================================================== */
const DUR = { klausur: 80 * 60000 };
const EXAM_ENG = {};
const kTasks = () => DATA.klausur;
const kMax = () => DATA.klausur.reduce((s, k) => s + k.pts, 0);
function remaining() { const R = ST.examRun; return R && DUR[R.phase] ? DUR[R.phase] - (Date.now() - R.phaseStart) : 0; }
function mmss(ms) { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

function advancePhase(auto) {
  const R = ST.examRun; if (!R) return;
  R.phase = 'review'; R.score = R.score || {};
  save();
  if (auto) toast('⏰ Zeit abgelaufen – Auswertung.', 3500);
  go('#/klausur/auswertung');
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
  pill.textContent = '⏱ Klausur ' + mmss(rem) + ' → zurück';
  pill.classList.toggle('warn', rem < 5 * 60000);
}

route(/^\/klausur$/, main => {
  main.appendChild(h('p', { class: 'eyebrow' }, 'Prüfungsmodus'));
  main.appendChild(h('h1', null, 'Klausursimulator', h('span', { class: 'sub' }, 'Klausur vom letzten Jahr')));
  main.appendChild(h('p', { class: 'tag', html: fmt('**80 Minuten**, sechs Aufgaben (' + kMax() + ' Punkte, Verteilung geschätzt: etwa 1 Punkt pro Minute). Lösung auf Papier rechnen/zeichnen oder hier notieren, danach Gegenüberstellung mit der Musterlösung und Selbstbewertung nach Punkteraster. Zu jeder Aufgabe gibt es das passende Werkzeug zum Nachprüfen.') }));
  const R = ST.examRun;
  const box = h('div', { class: 'card', style: { marginTop: '22px' } });
  if (R) {
    box.appendChild(h('h3', null, R.phase === 'review' ? 'Auswertung offen' : 'Klausur läuft'));
    box.appendChild(h('div', { class: 'row' }, h('a', { class: 'btn primary', href: R.phase === 'review' ? '#/klausur/auswertung' : '#/klausur/run' }, 'Fortsetzen'),
      h('button', { type: 'button', class: 'btn ghost', onclick: () => { ask('Laufende Klausur verwerfen?', () => { ST.examRun = null; save(); render(); }) } }, 'Verwerfen')));
  } else {
    box.appendChild(h('h3', null, 'Bereit?'));
    box.appendChild(h('div', { html: ul(['Papier und Stift bereitlegen – ER-Diagramm und B-Bäume zeichnest du wie in der echten Klausur.', 'Der Timer läuft weiter, auch wenn du die Seite verlässt oder neu lädst.', 'Notizen werden laufend gespeichert; die Werkzeuge erst **nach** der Abgabe benutzen.', 'Zeitplan: ~13 min pro Aufgabe. Erst die sicheren Punkte (SQL, B-Baum, Normalformen) holen.']) }));
    box.appendChild(h('button', { type: 'button', class: 'btn primary', onclick: () => { for (const n in EXAM_ENG) delete EXAM_ENG[n]; ST.examRun = { phase: 'klausur', startedAt: Date.now(), phaseStart: Date.now(), ans: {}, checks: {}, cur: 1 }; save(); go('#/klausur/run'); } }, '▶ Klausur starten (80 min)'));
  }
  main.appendChild(box);
  main.appendChild(h('div', { class: 'sechead' }, 'Aufgaben einzeln üben'));
  main.appendChild(h('div', { class: 'exlist' }, DATA.klausur.map(k => h('a', { class: 'exitem', href: '#/ex/kA' + k.nr }, h('span', { class: 'ty' }, 'A' + k.nr + ' · ' + k.pts + ' Pkt'), h('span', { class: 'nm' }, k.short), boxDots('kA' + k.nr)))));
  if (ST.exams.length) {
    main.appendChild(h('div', { class: 'sechead' }, 'Bisherige Probeklausuren'));
    main.appendChild(h('div', { class: 'tblwrap', html: '<table class="t"><tr><th>Datum</th><th class="num">Punkte</th><th class="num">%</th></tr>' +
      ST.exams.slice().reverse().map(e => '<tr><td>' + new Date(e.date).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) + '</td><td class="num">' + e.pts + ' / ' + e.max + '</td><td class="num">' + Math.round(e.pts / e.max * 100) + '</td></tr>').join('') + '</table>' }));
  }
});
route(/^\/klausur\/aufgabe\/(\d+)$/, (main, n) => go('#/ex/kA' + n));

route(/^\/klausur\/run$/, main => {
  const R = ST.examRun;
  if (!R) { go('#/klausur'); return; }
  if (R.phase === 'review') { go('#/klausur/auswertung'); return; }
  if (remaining() <= 0) { advancePhase(true); return; }
  const tasks = kTasks();
  if (!tasks.some(k => k.nr === R.cur)) R.cur = tasks[0].nr;
  const k = DATA.klausur.find(z => z.nr === R.cur);
  main.appendChild(h('div', { class: 'examhead' }, h('div', null, h('p', { class: 'eyebrow', style: { margin: 0 } }, 'Klausur · 80 min · ' + kMax() + ' Pkt'), h('div', { class: 'clock' }, mmss(remaining()))),
    h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn dark', onclick: () => { ask('Klausur abgeben und zur Auswertung?', () => advancePhase(false)); } }, 'Abgeben → Auswertung')));
  main.appendChild(h('div', { class: 'tasknav', role: 'tablist' }, tasks.map(t => h('button', { type: 'button', class: ((R.ans[t.nr] || '').trim() ? 'done' : '') + (t.nr === R.cur ? ' cur' : ''), onclick: () => { R.cur = t.nr; save(); render(); }, 'aria-label': 'Aufgabe ' + t.nr }, t.nr))));
  const ta = h('textarea', { class: 'ans', style: { minHeight: '260px' }, placeholder: k.ph || 'Lösung / Notizen …' });
  ta.value = R.ans[k.nr] || '';
  let tmr; ta.addEventListener('input', () => { R.ans[k.nr] = ta.value; clearTimeout(tmr); tmr = setTimeout(save, 400); });
  onLeave(() => { R.ans[k.nr] = ta.value; save(); });
  const card = h('section', { class: 'exframe' }, h('div', { class: 'exmeta' }, h('span', { class: 'pill n' }, 'Aufgabe ' + k.nr), h('span', null, k.pts + ' Punkte (geschätzt)')), h('div', { class: 'qtext', html: fmt(k.q) }), exContext(k));
  if (k.ex && DATA.ex[k.ex]) {
    // interaktive Klausuraufgabe (z. B. ER-Baukasten): Engine bleibt während des Durchlaufs erhalten
    const xe = DATA.ex[k.ex];
    const eng = EXAM_ENG[k.nr] || (EXAM_ENG[k.nr] = ENGINES[xe.type](xe));
    card.appendChild(h('div', { class: 'small muted' }, 'Baue das Diagramm hier (oder zeichne es auf Papier). Ausgewertet wird nach der Abgabe.'));
    if (xe.ctx) card.appendChild(exContext({ ctx: xe.ctx }));
    card.appendChild(eng.el);
    ta.style.minHeight = '90px';
  }
  card.appendChild(ta);
  const idx = tasks.indexOf(k);
  card.appendChild(h('div', { class: 'exactions' }, idx > 0 ? h('button', { type: 'button', class: 'btn', onclick: () => { R.cur = tasks[idx - 1].nr; save(); render(); } }, '← A' + tasks[idx - 1].nr) : null, h('span', { class: 'spacer' }), idx < tasks.length - 1 ? h('button', { type: 'button', class: 'btn primary', onclick: () => { R.cur = tasks[idx + 1].nr; save(); render(); } }, 'A' + tasks[idx + 1].nr + ' →') : null));
  main.appendChild(card);
  main.appendChild(h('p', { class: 'small muted' }, 'Tipp: Zeichnungen (ER, B-Baum) auf Papier – hier nur Stichpunkte, damit du später vergleichen kannst.'));
  setTimeout(() => ta.focus({ preventScroll: true }), 50);
});

route(/^\/klausur\/auswertung$/, main => {
  const R = ST.examRun;
  if (!R) { go('#/klausur'); return; }
  if (R.phase !== 'review') { go('#/klausur/run'); return; }
  R.score = R.score || {};
  const ptsOf = k => Math.min(k.pts, (R.score[k.nr] || []).reduce((s, i) => s + k.rubric[i][1], 0));
  const sum = () => kTasks().reduce((s, k) => s + ptsOf(k), 0);
  const head = h('div', { class: 'card', style: { position: 'sticky', top: '96px', zIndex: 20 } });
  const paintHead = () => {
    head.innerHTML = '';
    const tot = sum();
    head.appendChild(h('div', { class: 'row' }, h('div', null, h('div', { class: 'stat' }, fmtNum(tot, 1) + ' / ' + kMax()), h('div', { class: 'statlbl' }, Math.round(tot / kMax() * 100) + ' % · ' + (tot >= kMax() / 2 ? 'bestanden (≥ 50 %)' : 'unter 50 %'))),
      h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn primary', onclick: finish }, 'Ergebnis speichern')));
  };
  function finish() {
    const weak = [];
    DATA.klausur.forEach(k => { if (ptsOf(k) < k.pts / 2) (k.st || []).forEach(sid => { if (!weak.includes(sid)) weak.push(sid); }); });
    weak.forEach(sid => { const s = ST.stations[sid] || (ST.stations[sid] = {}); s.conf = 'unsicher'; s.t = Date.now(); });
    DATA.klausur.forEach(k => record('kA' + k.nr, ptsOf(k) >= k.pts * 0.8 ? 1 : ptsOf(k) >= k.pts / 2 ? 0.5 : 0));
    ST.exams.push({ date: Date.now(), pts: sum(), max: kMax(), per: Object.fromEntries(DATA.klausur.map(k => [k.nr, ptsOf(k)])) });
    ST.examRun = null; save();
    toast(weak.length ? weak.length + ' Stationen als „noch unsicher“ markiert – siehe Schwächen-Tracker.' : 'Gespeichert. Stark!', 3500);
    go('#/');
  }
  main.appendChild(h('p', { class: 'eyebrow' }, 'Auswertung'));
  main.appendChild(h('h1', null, 'Vergleich & Selbstbewertung'));
  main.appendChild(h('p', { class: 'tag' }, 'Lies deine Antwort neben der Musterlösung und hake ehrlich ab, was du sinngemäß drin hast. Aufgaben unter 50 % markieren ihre Stationen als „noch unsicher“.'));
  main.appendChild(head); paintHead();
  DATA.klausur.forEach(k => {
    const sc = R.score[k.nr] || (R.score[k.nr] = []);
    const badge = h('span', { class: 'ptsbadge' }, fmtNum(ptsOf(k), 1) + ' / ' + k.pts);
    const rub = h('div', { class: 'rubric' }, k.rubric.map(([t, p], i) => {
      const cb = h('input', { type: 'checkbox', checked: sc.includes(i) });
      cb.addEventListener('change', () => { cb.checked ? sc.push(i) : sc.splice(sc.indexOf(i), 1); save(); badge.textContent = fmtNum(ptsOf(k), 1) + ' / ' + k.pts; paintHead(); });
      return h('label', null, cb, h('span', { html: fmt(t) }), h('span', { class: 'p' }, '+' + fmtNum(p, 1)));
    }));
    main.appendChild(h('section', { class: 'exframe' },
      h('div', { class: 'exmeta' }, h('span', { class: 'pill n' }, 'A' + k.nr), h('span', null, k.short), h('span', { class: 'spacer' }), badge),
      h('details', null, h('summary', { class: 'small muted', style: { cursor: 'pointer' } }, 'Aufgabenstellung'), h('div', { class: 'qtext', html: fmt(k.q) }), exContext(k)),
      h('div', { class: 'cmp', style: { marginTop: '10px' } },
        h('div', null, h('h4', null, 'Deine Antwort'), h('div', { class: 'yours' }, (R.ans[k.nr] || '').trim() || '— leer —'), EXAM_ENG[k.nr] ? (() => { const e = EXAM_ENG[k.nr], r = e.check(), rv = e.review ? e.review() : null; return h('div', { class: 'fb ' + (r.q >= 1 ? 'ok' : r.q > 0 ? 'info' : 'bad') }, h('h4', null, 'Baukasten: ' + (r.q >= 1 ? 'alles richtig' : 'noch Fehler')), h('p', { html: fmt(r.msg) }), rv ? h('details', null, h('summary', null, 'Auflösung ansehen'), h('div', { html: rv.html })) : null); })() : null, k.tool ? h('a', { class: 'btn sm', href: k.tool[0], style: { marginTop: '8px' } }, '⚙ ' + k.tool[1]) : null),
        h('div', null, h('h4', null, 'Musterlösung'), h('div', { class: 'musterl', html: musterHTML(k.muster) }))),
      h('h4', null, 'Punkteraster – was hast du sinngemäß?'), rub));
  });
});
