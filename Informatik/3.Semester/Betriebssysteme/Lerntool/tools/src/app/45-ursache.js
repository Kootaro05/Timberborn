/* =====================================================================
   45-ursache.js · „Ursache → Wirkung“-Simulatoren
   Regler bewegen, Wirkung sehen, Begründung mitlesen: Memory Wall + Cache,
   Von-Neumann-Flaschenhals, Race Condition, Deadlock, Prioritätsinversion,
   Round-Robin-Quantum, Polling/Interrupt/DMA, Page Faults, RISC vs. CISC.
   Jeder Simulator endet mit „Warum?“ (Ursachenkette) und einem Klausur-Satz.
   ===================================================================== */
const UC = { ind: '#3a4cf0', amb: '#e08a1e', grn: '#179a5c', red: '#d4452f', gry: '#7a8093', vio: '#7a3cf0' };
const nf = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('de-DE');

function uSlider(label, min, max, step, value, show, onInput, opts = {}) {
  const out = h('b', { class: 'mono' });
  const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
  const upd = () => { out.textContent = show(+inp.value); };
  inp.addEventListener('input', () => { upd(); onInput(); });
  upd();
  return { el: h('label', { class: 'uslider' }, h('span', null, label, ' ', out), inp, opts.hint ? h('span', { class: 'small muted' }, opts.hint) : null), get v() { return +inp.value; }, set(v) { inp.value = v; upd(); } };
}
function kpis(list) { return h('div', { class: 'kpis' }, list.map(([v, l, c]) => h('div', { class: 'kpi' + (c ? ' ' + c : '') }, h('div', { class: 'stat' }, v), h('div', { class: 'statlbl' }, l)))); }
function whyBox(items, title = 'Warum? Die Ursachenkette') { return h('div', { class: 'why ukette' }, h('div', { class: 'lbl' }, title), h('ol', null, items.map(t => h('li', { html: fmt(t) })))); }
function satzBox(t) { return h('div', { class: 'musterl' }, h('div', { class: 'lbl' }, 'So schreibst du es in der Klausur'), h('p', { html: fmt(t) })); }
function hbars(rows, max) {
  return h('div', { class: 'hbars' }, rows.map(([l, v, c, txt]) => h('div', { class: 'hbar' }, h('span', { class: 'hl' }, l),
    h('span', { class: 'ht' }, h('i', { style: { width: Math.max(0.5, Math.min(100, v / max * 100)) + '%', background: c || UC.ind } })), h('span', { class: 'hv mono' }, txt))));
}
/* Liniendiagramm, optional logarithmisch */
function lineChart(o) {
  const W = 520, H = 230, L = 54, R = 12, T = 14, B = 36;
  const xs = o.xs, all = o.series.flatMap(s => s.ys).filter(v => v > 0);
  const lo = o.log ? Math.floor(Math.log10(Math.min(...all))) : 0, hi = o.log ? Math.ceil(Math.log10(Math.max(...all))) : (o.ymax || Math.max(...all) * 1.08);
  const X = x => L + (x - xs[0]) / (xs[xs.length - 1] - xs[0]) * (W - L - R);
  const Y = y => o.log ? T + (hi - Math.log10(Math.max(y, 10 ** lo))) / (hi - lo) * (H - T - B) : T + (1 - y / hi) * (H - T - B);
  const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'gfx uchart', role: 'img', 'aria-label': o.title || 'Diagramm' });
  const ticks = o.log ? Array.from({ length: hi - lo + 1 }, (_, i) => 10 ** (lo + i)) : [0, .25, .5, .75, 1].map(f => f * hi);
  ticks.forEach(t => { svg.appendChild(s('path', { d: 'M' + L + ',' + Y(t) + ' H' + (W - R), class: 'grid' })); const tx = s('text', { x: L - 6, y: Y(t) + 4, 'text-anchor': 'end', class: 'sm' }); tx.textContent = o.fmtY ? o.fmtY(t) : t; svg.appendChild(tx); });
  (o.xticks || [xs[0], xs[xs.length - 1]]).forEach(x => { const tx = s('text', { x: X(x), y: H - B + 16, 'text-anchor': 'middle', class: 'sm' }); tx.textContent = x; svg.appendChild(tx); });
  if (o.xLabel) { const tx = s('text', { x: (L + W - R) / 2, y: H - 4, 'text-anchor': 'middle', class: 'sm' }); tx.textContent = o.xLabel; svg.appendChild(tx); }
  if (o.band) svg.appendChild(s('path', { d: 'M' + o.band.a.map((v, i) => X(xs[i]) + ',' + Y(v)).join(' L') + ' L' + o.band.b.map((v, i) => X(xs[i]) + ',' + Y(v)).reverse().join(' L') + ' Z', fill: UC.red, opacity: .1 }));
  o.series.forEach(sr => svg.appendChild(s('path', { d: 'M' + sr.ys.map((v, i) => X(xs[i]) + ',' + Y(v)).join(' L'), fill: 'none', stroke: sr.c, 'stroke-width': 2.6 })));
  if (o.marker != null) {
    svg.appendChild(s('path', { d: 'M' + X(o.marker) + ',' + T + ' V' + (H - B), stroke: UC.gry, 'stroke-dasharray': '4 4' }));
    o.series.forEach(sr => { const i = xs.indexOf(o.marker); if (i >= 0) svg.appendChild(s('circle', { cx: X(o.marker), cy: Y(sr.ys[i]), r: 5, fill: sr.c })); });
  }
  let ly = T + 4; o.series.forEach(sr => { svg.appendChild(s('rect', { x: L + 10, y: ly, width: 12, height: 4, fill: sr.c })); const t = s('text', { x: L + 28, y: ly + 6, class: 'sm' }); t.textContent = sr.name; svg.appendChild(t); ly += 16; });
  return h('div', { class: 'gwrap uchartwrap' }, svg);
}
/* Zeitleiste (Gantt) aus Zeilen [{name, cells:[{t, c, txt}]}] */
function timeline(rows, n, opts = {}) {
  const cw = opts.cw || Math.max(14, Math.min(30, 460 / n)), lw = opts.lw || 62, W = lw + n * cw + 6, rh = 26, H = rows.length * (rh + 6) + 24;
  const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'gfx utl', role: 'img', 'aria-label': opts.title || 'Zeitleiste' });
  svg.style.setProperty('--gw', Math.round(W * 1.5) + 'px'); // passt sich an, Vergrößern zeigt sie groß
  rows.forEach((r, ri) => {
    const y = ri * (rh + 6) + 4;
    const t = s('text', { x: lw - 6, y: y + 17, 'text-anchor': 'end', class: 'b' }); t.textContent = r.name; svg.appendChild(t);
    svg.appendChild(s('rect', { x: lw, y, width: n * cw, height: rh, fill: 'none', stroke: 'var(--line)' }));
    r.cells.forEach(c => {
      svg.appendChild(s('rect', { x: lw + c.t * cw + 1, y: y + 1, width: (c.w || 1) * cw - 2, height: rh - 2, rx: 3, fill: c.c, opacity: c.o || 1 }));
      if (c.txt) { const tx = s('text', { x: lw + (c.t + (c.w || 1) / 2) * cw, y: y + 17, 'text-anchor': 'middle', class: 'mono ' + ((c.o || 1) < .5 ? 'utd' : 'ut') }); tx.textContent = c.txt; svg.appendChild(tx); }
    });
  });
  for (let i = 0; i <= n; i += opts.every || (n > 24 ? 5 : 2)) { const t = s('text', { x: lw + i * cw, y: H - 4, 'text-anchor': 'middle', class: 'sm' }); t.textContent = i; svg.appendChild(t); }
  return zoomable(h('div', { class: 'gwrap' }, svg));
}
const ucCard = (...kids) => h('div', { class: 'card', style: { marginTop: '14px' } }, ...kids);

/* ---------- 1 · Memory Wall + Cache ---------- */
route(/^\/sim\/memwall$/, main => {
  simIntro(main, 'Memory Wall & Cache', 'Ursache: Die CPU wurde jedes Jahr um ca. **60 %** schneller, der DRAM nur um ca. **9 %**. Wirkung: Die CPU wartet. Gegenmittel: ein kleiner, schneller **Cache** aus SRAM.');
  const years = Array.from({ length: 31 }, (_, i) => 1980 + i);
  const A = h('div'), Bx = h('div');
  const yr = uSlider('Jahr', 1980, 2010, 1, 2000, v => v, paintA);
  function paintA() {
    const y = yr.v - 1980, cpu = 1.6 ** y, ram = 1.09 ** y;
    A.innerHTML = '';
    A.append(lineChart({ xs: years, log: true, xticks: [1980, 1990, 2000, 2010], xLabel: 'Jahr (Leistung relativ zu 1980, log. Skala)', marker: yr.v, fmtY: t => t >= 1e6 ? (t / 1e6).toLocaleString('de-DE') + ' Mio' : t.toLocaleString('de-DE'),
      band: { a: years.map(x => 1.6 ** (x - 1980)), b: years.map(x => 1.09 ** (x - 1980)) },
      series: [{ name: 'CPU (+60 %/Jahr)', c: UC.ind, ys: years.map(x => 1.6 ** (x - 1980)) }, { name: 'DRAM (+9 %/Jahr)', c: UC.amb, ys: years.map(x => 1.09 ** (x - 1980)) }] }),
      kpis([[nf(cpu, 0) + '×', 'CPU seit 1980'], [nf(ram, 1) + '×', 'DRAM seit 1980'], [nf(cpu / ram, 0) + '×', 'Lücke (Memory Wall)', 'warn']]),
      whyBox(['Die Integrationsdichte stieg → CPUs bekamen **höhere Taktraten** (Verdopplung etwa alle 1,5 Jahre).', 'DRAM wurde vor allem **größer und billiger**, aber kaum schneller (Verdopplung etwa alle 10 Jahre).', 'Pro Jahr wächst die Lücke um den Faktor 1,6 / 1,09 ≈ **1,47** – rund **50 %**. Im Jahr ' + yr.v + ' ist die CPU **' + nf(cpu / ram, 0) + '-mal** so stark gewachsen wie der Speicher.', 'Jeder Zugriff auf den RAM kostet also immer **mehr CPU-Takte** → die CPU steht in **Wartezyklen** still → der Speicher **limitiert** die Gesamtleistung.']));
  }
  const hit = uSlider('Trefferquote des Cache', 0, 99, 1, 95, v => v + ' %', paintB);
  const tc = uSlider('Cache-Zugriff (SRAM)', 1, 20, 1, 4, v => v + ' Takte', paintB);
  const tr = uSlider('RAM-Zugriff (DRAM)', 20, 400, 10, 200, v => v + ' Takte', paintB);
  const fm = uSlider('Befehle mit Speicherzugriff', 5, 60, 5, 30, v => v + ' %', paintB);
  function paintB() {
    const p = hit.v / 100, f = fm.v / 100;
    const eat = tc.v + (1 - p) * tr.v, cpiNo = 1 + f * tr.v, cpiC = 1 + f * eat;
    Bx.innerHTML = '';
    Bx.append(kpis([[nf(eat, 1), 'Takte pro Zugriff (mit Cache)'], [nf(tr.v / eat, 1) + '×', 'schnellerer Speicherzugriff', 'ok'], [nf(cpiNo / cpiC, 1) + '×', 'schnelleres Programm', 'ok']]),
      hbars([['ohne Cache', f * tr.v / cpiNo * 100, UC.red, nf(f * tr.v / cpiNo * 100, 0) + ' % Warten'], ['mit Cache', f * eat / cpiC * 100, UC.grn, nf(f * eat / cpiC * 100, 0) + ' % Warten']], 100),
      h('p', { class: 'small muted mono' }, 'mittlere Zugriffszeit = Cache + (1 − Trefferquote) · RAM = ' + tc.v + ' + ' + nf(1 - p, 2) + ' · ' + tr.v + ' = ' + nf(eat, 1) + ' Takte'),
      whyBox(['Programme greifen immer wieder auf **dieselben Daten und Befehle** zu (Schleifen, Variablen) – **Lokalität**.', 'Der Cache **hält** genau diese Daten in schnellem **SRAM** nahe am Kern **vor**.', 'Bei einem **Treffer** kostet der Zugriff nur ' + tc.v + ' Takte statt ' + tr.v + '. Nur bei einem **Fehlzugriff** (' + (100 - hit.v) + ' %) muss die CPU auf den RAM warten.', 'Darum sinkt der Wartezeitanteil von ' + nf(f * tr.v / cpiNo * 100, 0) + ' % auf ' + nf(f * eat / cpiC * 100, 0) + ' % – die Memory Wall wird **abgemildert**, nicht beseitigt.', hit.v < 80 ? 'Achtung: Bei niedriger Trefferquote bringt der Cache wenig – deshalb mehrere Stufen (L1, L2, L3) und teilweise getrennte Caches für Daten und Befehle (L1d/L1i).' : 'Spiel mit der Trefferquote: Schon von 95 % auf 80 % verdreifacht sich die mittlere Zugriffszeit fast.']));
  }
  main.append(ucCard(h('h3', null, '① Ursache: CPU und DRAM wachsen unterschiedlich schnell'), h('div', { class: 'uctrl' }, yr.el), A),
    ucCard(h('h3', null, '② Gegenmittel: Cache'), h('div', { class: 'uctrl' }, hit.el, tc.el, tr.el, fm.el), Bx),
    satzBox('Die **Memory Wall** ist eine **technische** Limitierung: Die CPU-Leistung stieg (ca. 60 %/Jahr) viel schneller als die des DRAM (ca. 9 %/Jahr). Bei Speicherzugriffen **wartet** die CPU, der Speicher **limitiert** die Gesamtleistung. Abhilfe: **Cache** aus SRAM zwischen Kern und RAM **hält** häufig genutzte Daten und Befehle **vor**.'));
  paintA(); paintB();
});

/* ---------- 2 · Von-Neumann-Flaschenhals ---------- */
route(/^\/sim\/vnbus$/, main => {
  simIntro(main, 'Von-Neumann-Flaschenhals', 'Ursache: Befehle **und** Daten teilen sich **einen** Bus. Jeder Befehl braucht erst den Befehlsabruf, dann evtl. einen Datenzugriff – **nacheinander**. Harvard hat zwei Busse und kann beides **gleichzeitig**.');
  const box = h('div');
  const n = uSlider('Befehle im Programm', 4, 16, 1, 10, v => v, paint);
  const d = uSlider('Befehle mit Datenzugriff', 0, 100, 10, 60, v => v + ' %', paint);
  function paint() {
    const N = n.v, need = i => Math.floor((i + 1) * d.v / 100) > Math.floor(i * d.v / 100);
    const vn = [], hvI = [], hvD = []; let t = 0;
    for (let i = 0; i < N; i++) { vn.push({ t: t++, c: UC.ind, txt: 'B' + (i + 1) }); if (need(i)) vn.push({ t: t++, c: UC.amb, txt: 'D' + (i + 1) }); }
    const tv = t;
    for (let i = 0; i < N; i++) { hvI.push({ t: i, c: UC.ind, txt: 'B' + (i + 1) }); if (need(i)) hvD.push({ t: i + 1, c: UC.amb, txt: 'D' + (i + 1) }); }
    const th = Math.max(N, ...hvD.map(c => c.t + 1));
    const dn = Array.from({ length: N }, (_, i) => need(i)).filter(Boolean).length;
    box.innerHTML = '';
    box.append(h('h4', null, 'Von Neumann: ein gemeinsamer Bus'), timeline([{ name: 'Bus', cells: vn }], Math.max(tv, th)),
      h('h4', null, 'Harvard: Befehlsbus und Datenbus parallel'), timeline([{ name: 'Befehle', cells: hvI }, { name: 'Daten', cells: hvD }], Math.max(tv, th)),
      kpis([[tv, 'Bustakte Von Neumann', 'warn'], [th, 'Bustakte Harvard', 'ok'], [nf(tv / th, 2) + '×', 'Harvard schneller']]),
      whyBox(['Jeder Befehl muss erst über den Bus **geholt** werden (B), ' + dn + ' von ' + N + ' Befehlen brauchen danach noch **Daten** (D).', 'Bei Von Neumann laufen B und D über **denselben** Bus → sie müssen sich **anstellen**: ' + N + ' + ' + dn + ' = **' + tv + '** Takte.', 'Bei Harvard holt der Befehlsbus schon den nächsten Befehl, während der Datenbus die Daten des aktuellen liefert → **' + th + '** Takte.', 'Egal wie schnell die CPU rechnet – der **eine Bus** begrenzt, wie schnell Befehle und Daten ankommen. Das ist eine **konzeptionelle** Grenze der Architektur, keine der Technik.', 'Gegenstrategien: Chipsatz in **VLSI**, Bus **unterteilen** (North-/Southbridge), heute **getrennte L1-Caches** für Befehle und Daten → „modifizierte Harvard-Architektur“.']));
  }
  main.append(ucCard(h('div', { class: 'uctrl' }, n.el, d.el), box),
    satzBox('Der **Von-Neumann-Flaschenhals** ist eine **konzeptionelle** Limitierung: Daten und Befehle teilen sich **einen Bus** und werden **sequenziell** übertragen; die CPU **wartet** auf den Chipsatz, das Bussystem **begrenzt** die Systemleistung.'));
  paint();
});

/* ---------- 3 · Race Condition ---------- */
route(/^\/sim\/race$/, main => {
  simIntro(main, 'Race Condition: verlorene Erhöhung', 'Zwei Threads führen `zaehler = zaehler + 1` aus. In Maschinensprache sind das **drei** Schritte: lesen, addieren, schreiben. Du bist der Scheduler: Wer darf als Nächstes?');
  let mutex = false, st;
  const PROG = m => m ? ['down(s)', 'lies zaehler → reg', 'reg = reg + 1', 'schreib reg → zaehler', 'up(s)'] : ['lies zaehler → reg', 'reg = reg + 1', 'schreib reg → zaehler'];
  const reset = () => { st = { c: 0, s: 1, T: [{ pc: 0, reg: null, blk: false }, { pc: 0, reg: null, blk: false }], log: [] }; paint(); };
  const view = h('div'), out = h('div');
  const seg = h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { mutex = false; reset(); } }, 'ohne Schutz'), h('button', { type: 'button', onclick: () => { mutex = true; reset(); } }, 'mit Semaphor (Mutex)'));
  function step(k) {
    const P = PROG(mutex), T = st.T[k], o = st.T[1 - k];
    if (T.pc >= P.length) return;
    const ins = P[T.pc];
    if (ins === 'down(s)') { if (st.s === 0) { T.blk = true; st.log.push('T' + (k + 1) + ': down(s) bei s = 0 → **blockiert** (wartet, statt aktiv zu prüfen)'); paint(); return; } st.s = 0; st.log.push('T' + (k + 1) + ': down(s) → s = 0, betritt die kritische Region'); }
    else if (ins.startsWith('lies')) { T.reg = st.c; st.log.push('T' + (k + 1) + ': liest zaehler = ' + st.c); }
    else if (ins.startsWith('reg')) { T.reg++; st.log.push('T' + (k + 1) + ': rechnet reg = ' + T.reg + ' (nur im eigenen Register!)'); }
    else if (ins.startsWith('schreib')) { st.log.push('T' + (k + 1) + ': schreibt ' + T.reg + ' → zaehler' + (st.c === T.reg ? ' (stand schon da – die andere Erhöhung ist **verloren**)' : '')); st.c = T.reg; }
    else if (ins === 'up(s)') { st.s = 1; st.log.push('T' + (k + 1) + ': up(s) → s = 1'); if (o.blk) { o.blk = false; st.log.push('→ T' + (2 - k) + ' wird **geweckt**'); } }
    T.pc++; paint();
  }
  function paint() {
    $$('button', seg).forEach((b, i) => b.classList.toggle('on', i === (mutex ? 1 : 0)));
    const P = PROG(mutex);
    view.innerHTML = '';
    view.append(h('div', { class: 'racegrid' }, [0, 1].map(k => { const T = st.T[k]; return h('div', { class: 'card racet' + (T.blk ? ' blk' : '') },
      h('h4', null, 'Thread ' + (k + 1) + (T.blk ? ' · blockiert' : T.pc >= P.length ? ' · fertig' : '')),
      h('ol', { class: 'code' }, P.map((l, i) => h('li', { class: i === T.pc ? 'cur' : i < T.pc ? 'done' : '' }, l))),
      h('div', { class: 'mono small' }, 'Register reg = ' + (T.reg == null ? '–' : T.reg)),
      h('button', { type: 'button', class: 'btn sm primary', disabled: T.pc >= P.length || T.blk, onclick: () => step(k) }, 'T' + (k + 1) + ' einen Schritt')); })),
      kpis([[st.c, 'zaehler (gemeinsam)', st.T.every(t => t.pc >= P.length) ? (st.c === 2 ? 'ok' : 'warn') : ''], [mutex ? st.s : '–', 'Semaphor s']]),
      h('div', { class: 'evt', html: st.log.length ? st.log.slice(-4).map(fmt).join('<br>') : 'Tipp: T1 lesen lassen, dann T2 lesen lassen, dann beide fertig rechnen.' }));
    const done = st.T.every(t => t.pc >= P.length);
    if (done) view.append(h('div', { class: 'fb ' + (st.c === 2 ? 'ok' : 'bad') }, h('h4', null, st.c === 2 ? 'Ergebnis 2 – korrekt' : 'Ergebnis ' + st.c + ' statt 2 – Race Condition!'), h('p', null, st.c === 2 ? (mutex ? 'Der Semaphor erzwingt gegenseitigen Ausschluss – egal wie du schedulst.' : 'Diesmal Glück gehabt: kein Thread wurde zwischen Lesen und Schreiben unterbrochen.') : 'Beide haben denselben alten Wert gelesen, bevor einer geschrieben hat.')));
  }
  const sim = () => {
    const P = PROG(mutex), res = { 1: 0, 2: 0 };
    for (let r = 0; r < 1000; r++) {
      let c = 0, s0 = 1; const T = [{ pc: 0, reg: 0, blk: 0 }, { pc: 0, reg: 0, blk: 0 }];
      while (T.some(t => t.pc < P.length)) {
        const can = [0, 1].filter(k => T[k].pc < P.length && !(P[T[k].pc] === 'down(s)' && s0 === 0));
        const k = pick(can), t = T[k], ins = P[t.pc];
        if (ins === 'down(s)') s0 = 0; else if (ins === 'up(s)') s0 = 1; else if (ins.startsWith('lies')) t.reg = c; else if (ins.startsWith('reg')) t.reg++; else c = t.reg;
        t.pc++;
      }
      res[c]++;
    }
    out.innerHTML = ''; out.append(hbars([['Ergebnis 2 (richtig)', res[2], UC.grn, nf(res[2] / 10) + ' %'], ['Ergebnis 1 (falsch)', res[1], UC.red, nf(res[1] / 10) + ' %']], 1000));
  };
  main.append(ucCard(h('div', { class: 'row' }, seg, h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn sm ghost', onclick: reset }, '↺ neu')), view),
    ucCard(h('h3', null, '1000 zufällige Verschränkungen'), h('p', { class: 'small muted' }, 'Hier darf der Scheduler nach jedem Schritt zufällig wechseln. In echt passiert eine Unterbrechung genau zwischen Lesen und Schreiben viel seltener – aber eben nicht nie, und dann ist der Fehler kaum reproduzierbar.'), h('button', { type: 'button', class: 'btn sm', onclick: sim }, '▶ 1000-mal ausführen'), out),
    whyBox(['`zaehler++` ist **nicht atomar**: lesen, ändern, schreiben sind drei Maschinenbefehle.', 'Ein **preemptiver Scheduler** kann einen Thread **zwischen** diesen Schritten unterbrechen.', 'Liest der zweite Thread den **alten** Wert, bevor der erste geschrieben hat, rechnen beide mit demselben Wert.', 'Der zweite Schreibvorgang **überschreibt** den ersten → eine Erhöhung ist verloren. Das Ergebnis hängt von der **zeitlichen Reihenfolge** ab = Race Condition.', 'Abhilfe: **kritische Region** unter **gegenseitigem Ausschluss** – Semaphor/Mutex: down **blockiert** den zweiten Thread, bis up ihn **weckt**.']),
    satzBox('Eine **Race Condition** liegt vor, wenn nebenläufige Prozesse/Threads auf **gemeinsame Daten** zugreifen und das Ergebnis von der **zeitlichen Abfolge** abhängt. Abhilfe: Zugriffe als **kritische Region** mit **gegenseitigem Ausschluss** schützen (TSL, Semaphor).'));
  reset();
});

/* ---------- 4 · Deadlock ---------- */
route(/^\/sim\/deadlock$/, main => {
  simIntro(main, 'Deadlock: vier Bedingungen', 'P1 braucht Drucker **und** Scanner, P2 auch. Lass beide abwechselnd anfordern. Dann schalte eine der vier Bedingungen aus und schau, ob der Deadlock noch entstehen kann.');
  const STR = [['keine', 'Keine Gegenmaßnahme'], ['hold', '„Hold and Wait“ verhindern: alles auf einmal anfordern'], ['order', '„Circular Wait“ verhindern: feste Reihenfolge (Drucker vor Scanner)'], ['preempt', '„No Preemption“ aufheben: BS entzieht Ressource']];
  let strat = 'keine', st;
  const sel = h('select', null, STR.map(([v, l]) => h('option', { value: v }, l)));
  sel.addEventListener('change', () => { strat = sel.value; reset(); });
  const prog = k => strat === 'hold' ? [['beide', ['D', 'S']], ['frei', null]] : (k === 0 || strat === 'order') ? [['D', ['D']], ['S', ['S']], ['frei', null]] : [['S', ['S']], ['D', ['D']], ['frei', null]];
  const view = h('div');
  function reset() { st = { own: { D: null, S: null }, pc: [0, 0], wait: [null, null], log: [], dl: false, done: [false, false] }; paint(); }
  function tryStep(k) {
    const P = prog(k), [, need] = P[st.pc[k]];
    if (!need) { ['D', 'S'].forEach(r => { if (st.own[r] === k) st.own[r] = null; }); st.log.push('P' + (k + 1) + ' ist fertig und gibt alles frei.'); st.pc[k]++; st.done[k] = true; st.wait[k] = null;
      [0, 1].forEach(j => { if (st.wait[j] && st.wait[j].every(r => st.own[r] == null)) { st.wait[j].forEach(r => { st.own[r] = j; }); st.log.push('→ P' + (j + 1) + ' bekommt ' + st.wait[j].map(nm).join(' + ')); st.wait[j] = null; st.pc[j]++; } });
      paint(); return; }
    if (need.every(r => st.own[r] == null || st.own[r] === k)) { need.forEach(r => { st.own[r] = k; }); st.wait[k] = null; st.pc[k]++; st.log.push('P' + (k + 1) + ' belegt ' + need.map(nm).join(' + ') + '.'); }
    else { st.wait[k] = need; st.log.push('P' + (k + 1) + ' fordert ' + need.map(nm).join(' + ') + ' an → muss **warten**' + (strat === 'hold' ? ' – hält dabei aber **nichts**' : ' und **hält** dabei, was es schon hat') + '.'); }
    const cyc = [0, 1].every(j => st.wait[j] && st.wait[j].some(r => st.own[r] === 1 - j));
    if (cyc) {
      if (strat === 'preempt') { const v = 1; ['D', 'S'].forEach(r => { if (st.own[r] === v) st.own[r] = null; }); st.pc[v] = 0; st.wait[v] = null; st.log.push('Zyklus erkannt → BS **entzieht** P2 seine Ressource (P2 fängt neu an).'); const j = 0; if (st.wait[j].every(r => st.own[r] == null)) { st.wait[j].forEach(r => { st.own[r] = j; }); st.wait[j] = null; st.pc[j]++; st.log.push('→ P1 bekommt, was es braucht.'); } }
      else { st.dl = true; st.log.push('**DEADLOCK**: P1 wartet auf P2, P2 wartet auf P1.'); }
    }
    paint();
  }
  const nm = r => r === 'D' ? 'Drucker' : 'Scanner';
  function graph() {
    const svg = s('svg', { viewBox: '0 0 420 200', class: 'gfx', role: 'img', 'aria-label': 'Betriebsmittelgraph' }); svg.style.minWidth = '0';
    const defs = s('defs'); defs.appendChild(s('marker', { id: 'dlm', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: UC.gry }))); svg.appendChild(defs);
    const P = [[70, 100], [350, 100]], R = { D: [210, 40], S: [210, 160] };
    const edge = (a, b, c, dash) => svg.appendChild(s('path', { d: 'M' + a[0] + ',' + a[1] + ' L' + b[0] + ',' + b[1], stroke: c, 'stroke-width': 2.4, 'stroke-dasharray': dash ? '6 4' : null, 'marker-end': 'url(#dlm)' }));
    const shrink = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [b[0] - dx / L * r, b[1] - dy / L * r]; };
    ['D', 'S'].forEach(r => { if (st.own[r] != null) edge(R[r], shrink(R[r], P[st.own[r]], 30), UC.grn); });
    [0, 1].forEach(k => (st.wait[k] || []).forEach(r => { if (st.own[r] !== k) edge(P[k], shrink(P[k], R[r], 24), st.dl ? UC.red : UC.amb, true); }));
    P.forEach((p, k) => { svg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 28, fill: st.done[k] ? 'var(--green-bg)' : 'var(--indigo-bg)', stroke: UC.ind, 'stroke-width': 2 })); const t = s('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', class: 'b' }); t.textContent = 'P' + (k + 1); svg.appendChild(t); });
    Object.entries(R).forEach(([r, p]) => { svg.appendChild(s('rect', { x: p[0] - 42, y: p[1] - 18, width: 84, height: 36, rx: 4, fill: 'var(--amber-bg)', stroke: UC.amb, 'stroke-width': 2 })); const t = s('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle' }); t.textContent = nm(r); svg.appendChild(t); });
    return h('div', { class: 'gwrap' }, svg, h('div', { class: 'small muted' }, 'grün: Ressource → Prozess „belegt“ · gestrichelt: Prozess → Ressource „wartet“'));
  }
  function paint() {
    view.innerHTML = '';
    const conds = [['Mutual Exclusion', 'Drucker/Scanner kann nur einer nutzen', true], ['Hold and Wait', 'wer wartet, hält schon etwas', strat !== 'hold'], ['No Preemption', 'Ressourcen werden nicht entzogen', strat !== 'preempt'], ['Circular Wait', 'P1 → P2 → P1 möglich', strat !== 'order']];
    view.append(graph(),
      h('div', { class: 'row' }, [0, 1].map(k => h('button', { type: 'button', class: 'btn sm primary', disabled: st.dl || st.done[k], onclick: () => tryStep(k) }, 'P' + (k + 1) + ': ' + (st.done[k] ? 'fertig' : prog(k)[st.pc[k]][0] === 'frei' ? 'freigeben' : prog(k)[st.pc[k]][1].map(nm).join(' + ') + ' anfordern'))), h('span', { class: 'spacer' }), h('button', { type: 'button', class: 'btn sm ghost', onclick: reset }, '↺ neu')),
      h('div', { class: 'evt', html: st.log.slice(-4).map(fmt).join('<br>') || 'Probiere: P1 anfordern, dann P2 anfordern, dann wieder P1.' }),
      st.dl ? h('div', { class: 'fb bad' }, h('h4', null, 'Deadlock – keiner kommt je weiter'), h('p', null, 'Alle vier Bedingungen sind gleichzeitig erfüllt. Wähle oben eine Gegenmaßnahme und probiere es noch einmal.')) : null,
      h('div', { class: 'conds' }, conds.map(([n, d, on]) => h('div', { class: 'cond ' + (on ? 'on' : 'off') }, h('b', null, (on ? '● ' : '○ ') + n), h('span', { class: 'small' }, on ? d : 'ausgeschaltet → Deadlock unmöglich')))));
  }
  main.append(ucCard(h('div', { class: 'ctrl' }, h('label', null, 'Gegenmaßnahme', sel)), view),
    whyBox(['Ein Deadlock entsteht nur, wenn **alle vier** Bedingungen zugleich gelten: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.', 'Hier: P1 hält den Drucker und wartet auf den Scanner, P2 hält den Scanner und wartet auf den Drucker → **Zyklus**.', 'Fällt **eine** Bedingung weg, kann der Zyklus nicht entstehen: alles auf einmal anfordern (kein Hold and Wait), feste Reihenfolge (kein Circular Wait), Entzug (Preemption).', 'Behandlung im BS: **verhindern** (Bedingung ausschalten), **vermeiden** (Bankier-Algorithmus), **erkennen und beheben** (Prozess abbrechen/zurücksetzen) oder **ignorieren** (Vogel-Strauß – UNIX, Windows).']),
    satzBox('**Deadlock**: Jeder Prozess einer Menge wartet auf ein Ereignis (Freigabe einer Ressource), das nur ein anderer Prozess derselben Menge auslösen kann. Bedingungen: **Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait** – alle vier müssen gelten.'));
  reset();
});

/* ---------- 5 · Prioritätsinversion ---------- */
route(/^\/sim\/prioinv$/, main => {
  simIntro(main, 'Prioritätsinversion', 'Niedrig (L) sperrt die Variable X. Hoch (H) braucht X und muss warten. Kommt Mittel (M) dazu, verdrängt M den L – und H wartet auf **M**, obwohl M gar nichts mit X zu tun hat. Mars Pathfinder 1997.');
  let inh = false;
  const seg = h('div', { class: 'seg' }, h('button', { type: 'button', onclick: () => { inh = false; paint(); } }, 'ohne Gegenmittel'), h('button', { type: 'button', onclick: () => { inh = true; paint(); } }, 'Priority Inheritance'));
  const mLen = uSlider('Laufzeit von M', 0, 14, 1, 8, v => v + ' Takte', paint, { hint: '0 = M kommt nicht (nur „bounded“ Inversion)' });
  const box = h('div');
  function simulate() {
    const T = [{ n: 'H', p: 3, arr: 3, prog: ['c', 'x', 'x', 'c'] }, { n: 'M', p: 2, arr: 4, prog: Array(mLen.v).fill('c') }, { n: 'L', p: 1, arr: 0, prog: ['c', 'x', 'x', 'x', 'x', 'c'] }];
    T.forEach(t => { t.pc = 0; t.cells = []; t.fin = null; });
    let holder = null;
    for (let tick = 0; tick < 60 && T.some(t => t.pc < t.prog.length); tick++) {
      const ready = T.filter(t => t.arr <= tick && t.pc < t.prog.length && !(t.prog[t.pc] === 'x' && holder && holder !== t));
      const eff = t => (inh && holder === t && T.some(o => o !== t && o.arr <= tick && o.pc < o.prog.length && o.prog[o.pc] === 'x')) ? Math.max(t.p, ...T.filter(o => o !== t && o.arr <= tick && o.pc < o.prog.length && o.prog[o.pc] === 'x').map(o => o.p)) : t.p;
      const run = ready.sort((a, b) => eff(b) - eff(a))[0];
      T.forEach(t => { if (t !== run && t.arr <= tick && t.pc < t.prog.length) t.cells.push({ t: tick, c: UC.red, o: .22, txt: t.prog[t.pc] === 'x' && holder && holder !== t ? 'X?' : '' }); });
      if (!run) continue;
      const isX = run.prog[run.pc] === 'x';
      if (isX) holder = run;
      run.cells.push({ t: tick, c: isX ? UC.amb : run.n === 'H' ? UC.ind : run.n === 'M' ? UC.vio : UC.gry, txt: isX ? 'X' : '', o: eff(run) !== run.p ? .7 : 1 });
      if (eff(run) !== run.p) run.cells[run.cells.length - 1].txt = '↑';
      run.pc++;
      if (isX && (run.pc >= run.prog.length || run.prog[run.pc] !== 'x')) holder = null;
      if (run.pc >= run.prog.length) run.fin = tick + 1;
    }
    return T;
  }
  function paint() {
    $$('button', seg).forEach((b, i) => b.classList.toggle('on', i === (inh ? 1 : 0)));
    const T = simulate(), H = T[0], n = Math.max(...T.map(t => t.fin || 0));
    const wait = H.fin - H.arr - H.prog.length;
    box.innerHTML = '';
    box.append(timeline(T.map(t => ({ name: t.n + ' (' + t.p + ')', cells: t.cells })), n, { every: 2 }),
      h('p', { class: 'small muted' }, 'X = kritische Region mit Variable X · rot = bereit, kommt aber nicht dran · ↑ = L läuft mit geerbter hoher Priorität'),
      kpis([[H.fin, 'H fertig nach Takt', wait > 4 ? 'warn' : 'ok'], [wait, 'Takte Wartezeit für H', wait > 4 ? 'warn' : 'ok']]),
      whyBox(inh ? ['L **erbt** die Priorität von H, sobald H auf X wartet.', 'M kann L deshalb **nicht verdrängen** – L beendet seine kritische Region zügig.', 'X wird frei, H läuft sofort weiter. Die Wartezeit von H ist nur noch so lang wie der Rest der kritischen Region von L (**bounded**).'] :
        ['L hat X gesperrt und ist in seiner kritischen Region.', 'H kommt (höchste Priorität), braucht X → muss auf L **warten** (bounded Prioritätsinversion – unvermeidbar, aber kurz).', mLen.v ? 'M kommt: höher als L, braucht X nicht → M **verdrängt** L. L kann X nicht freigeben.' : 'Ohne M ist die Wartezeit begrenzt.', mLen.v ? 'H wartet jetzt auf M – je länger M läuft, desto länger (**unbounded**). Die Echtzeitfähigkeit geht verloren; beim Mars Pathfinder löste ein Watchdog deshalb Resets aus.' : 'Schieb den Regler hoch, um die unbounded Variante zu sehen.']));
  }
  main.append(ucCard(h('div', { class: 'row' }, seg), h('div', { class: 'uctrl' }, mLen.el), box),
    satzBox('**Prioritätsinversion**: Ein hoch priorisierter Prozess wartet auf eine Ressource, die ein niedrig priorisierter gesperrt hat; verdrängt ein mittlerer den niedrigen, wartet der hohe potenziell unbegrenzt. Gegenmittel **Priority Inheritance**: der niedrige **erbt** für die Dauer der kritischen Region die hohe Priorität.'));
  paint();
});

/* ---------- 6 · Round-Robin-Quantum ---------- */
route(/^\/sim\/quantum$/, main => {
  simIntro(main, 'Round Robin: das Quantum', 'Ursache: Jeder Kontextwechsel kostet Zeit, in der niemand rechnet. Wirkung: Ein **kleines** Quantum verschwendet viel CPU-Zeit, ein **großes** macht das System träge (wie FCFS).');
  const q = uSlider('Quantum', 1, 100, 1, 4, v => v + ' ms', paint);
  const sw = uSlider('Kontextwechsel', 0.1, 5, 0.1, 1, v => nf(v) + ' ms', paint);
  const n = uSlider('bereite Prozesse', 2, 20, 1, 5, v => v, paint);
  const box = h('div');
  function paint() {
    const ov = sw.v / (q.v + sw.v) * 100, wait = (n.v - 1) * (q.v + sw.v);
    const qs = Array.from({ length: 100 }, (_, i) => i + 1);
    box.innerHTML = '';
    box.append(kpis([[nf(ov, 1) + ' %', 'CPU-Zeit für Wechsel (Overhead)', ov > 10 ? 'warn' : 'ok'], [nf(wait, 0) + ' ms', 'max. Wartezeit bis man wieder dran ist', wait > 200 ? 'warn' : 'ok']]),
      lineChart({ xs: qs, xticks: [1, 20, 40, 60, 80, 100], xLabel: 'Quantum in ms', marker: q.v, ymax: 100, fmtY: t => nf(t, 0) + '', series: [{ name: 'Overhead in %', c: UC.red, ys: qs.map(x => sw.v / (x + sw.v) * 100) }, { name: 'max. Wartezeit (in % von 1 s)', c: UC.ind, ys: qs.map(x => Math.min(100, (n.v - 1) * (x + sw.v) / 10)) }] }),
      whyBox(['Nach jedem Quantum **sichert** das BS den Kontext (Register, PZ, PSW) und **lädt** den nächsten – das dauert ' + nf(sw.v) + ' ms, ohne dass ein Prozess rechnet.', 'Anteil verschwendeter Zeit = Wechsel / (Quantum + Wechsel) = ' + nf(sw.v) + ' / ' + nf(q.v + sw.v) + ' = **' + nf(ov, 1) + ' %**' + (q.v === 4 && sw.v === 1 ? ' – genau das Folienbeispiel (1 ms bei 4 ms = 20 %).' : '.'), 'Großes Quantum senkt den Overhead – aber jeder wartet bis zu (n − 1) · (Quantum + Wechsel) = **' + nf(wait, 0) + ' ms**, bis er wieder drankommt. Ab ca. 100 ms wirkt das System träge; im Extremfall verhält sich RR wie **FCFS**.', 'Kompromiss in der Praxis: **20–50 ms**. Außerdem: nach dem Wechsel sind Caches und TLB „kalt“ – versteckte Zusatzkosten.']),
      satzBox('Round Robin: Quantum **zu klein** → viele Kontextwechsel, hoher **Overhead** (z. B. 1 ms Wechsel bei 4 ms Quantum = 20 %); **zu groß** → lange Antwortzeiten, Verhalten wie **FCFS**. Üblich sind 20–50 ms.'));
  }
  main.append(ucCard(h('div', { class: 'uctrl' }, q.el, sw.el, n.el), box));
  paint();
});

/* ---------- 7 · Polling, Interrupt, DMA ---------- */
route(/^\/sim\/io$/, main => {
  simIntro(main, 'Polling, Interrupt, DMA', 'Ursache: Geräte sind **viel langsamer** als die CPU. Die Frage ist, wer auf wen wartet – und wie viel CPU-Zeit dabei verloren geht.');
  const kb = uSlider('Datenmenge', 1, 1024, 1, 64, v => v + ' KB', paint);
  const rate = uSlider('Gerät liefert', 1, 1000, 1, 100, v => v + ' KB/s', paint, { hint: 'Tastatur winzig, Festplatte/Netz groß' });
  const irq = uSlider('Kosten je Interrupt', 1, 50, 1, 5, v => v + ' µs', paint);
  const box = h('div');
  function paint() {
    const bytes = kb.v * 1024, T = kb.v / rate.v * 1e6; // µs
    const pol = T, intr = bytes * (irq.v + 0.05), dma = Math.ceil(bytes / 4096) * irq.v + 20;
    const pc = v => Math.min(100, v / T * 100);
    box.innerHTML = '';
    box.append(h('p', { class: 'small muted' }, 'Die Übertragung dauert ' + nf(T / 1000, 1) + ' ms (das Gerät ist der Engpass). Wie viel davon ist die CPU beschäftigt?'),
      hbars([['Polling', pc(pol), UC.red, nf(pc(pol), 1) + ' % CPU'], ['Interrupt je Byte', pc(intr), UC.amb, nf(pc(intr), 1) + ' % CPU'], ['DMA (Interrupt je 4-KB-Block)', pc(dma), UC.grn, nf(pc(dma), 2) + ' % CPU']], 100),
      whyBox(['**Polling**: Die CPU **fragt** das Gerät in einer Schleife ab („bist du fertig?“) → sie ist die **ganze** Übertragungszeit beschäftigt, auch wenn nichts kommt.', '**Interrupt**: Das Gerät **meldet sich** – die CPU arbeitet dazwischen an anderen Prozessen. Aber jeder Interrupt kostet ' + irq.v + ' µs (PSW + PC sichern, Routine, zurück). Bei ' + bytes.toLocaleString('de-DE') + ' Byte sind das ' + nf(intr / 1000, 1) + ' ms' + (pc(intr) >= 100 ? ' – mehr als die Übertragung selbst!' : '.'), '**DMA**: Der DMA-Controller **überträgt** direkt Gerät → RAM; die CPU bekommt nur **einen Interrupt pro Block** → fast keine CPU-Last.', 'Faustregel: Polling nur bei sonst untätigen Systemen (IoT-Sensor), Interrupts für wenige Ereignisse (Tastatur), DMA für große Datenmengen (Platte, Netz, Grafik).']),
      satzBox('**Polling** belegt die CPU mit Warteschleifen; **Interrupts** kehren die Beweislast um – das Gerät meldet sich und **entlastet** die CPU; **DMA** überträgt Blöcke direkt in den RAM, die CPU wird nur am Blockende per Interrupt informiert.'));
  }
  main.append(ucCard(h('div', { class: 'uctrl' }, kb.el, rate.el, irq.el), box));
  paint();
});

/* ---------- 8 · Page Faults ---------- */
route(/^\/sim\/pagefault$/, main => {
  simIntro(main, 'Warum Seitenfehler so teuer sind', 'Ursache: Die Festplatte ist rund **100.000-mal** langsamer als der RAM. Wirkung: Schon ein winziger Anteil Seitenfehler bremst den ganzen Rechner – bis zum **Thrashing**.');
  const p = uSlider('Seitenfehlerrate', 0, 60, 1, 20, v => fmtP(v), paint, { hint: 'logarithmisch: 1 von 100 Mio. bis 1 von 1.000' });
  const media = h('select', null, [['hdd', 'Festplatte (ca. 8 ms)'], ['ssd', 'SSD (ca. 0,1 ms)']].map(([v, l]) => h('option', { value: v }, l)));
  media.addEventListener('change', paint);
  const box = h('div');
  function rate(v) { return 10 ** (-8 + v / 12); }
  function fmtP(v) { const r = rate(v); return '1 von ' + Math.round(1 / r).toLocaleString('de-DE'); }
  function paint() {
    const ram = 100, pf = media.value === 'hdd' ? 8e6 : 1e5, r = rate(p.v); // ns
    const eat = (1 - r) * ram + r * pf, slow = eat / ram;
    box.innerHTML = '';
    box.append(kpis([[nf(eat, 0) + ' ns', 'mittlere Zugriffszeit (RAM: 100 ns)'], [nf(slow, 1) + '×', 'langsamer als reiner RAM', slow > 2 ? 'warn' : 'ok']]),
      hbars([['RAM-Anteil', (1 - r) * ram / eat * 100, UC.grn, nf((1 - r) * ram / eat * 100, 0) + ' % der Zeit'], ['Seitenfehler-Anteil', r * pf / eat * 100, UC.red, nf(r * pf / eat * 100, 0) + ' % der Zeit']], 100),
      whyBox(['Bei einem **Page Fault** (Present-Bit 0) löst die MMU einen **Trap** aus, das BS holt die Seite vom Datenträger, ggf. muss vorher ein Opfer **ausgelagert** werden.', 'Das dauert ' + (media.value === 'hdd' ? '≈ 8 ms = 8.000.000 ns' : '≈ 0,1 ms = 100.000 ns') + ' – ein RAM-Zugriff nur ≈ 100 ns.', 'Mittlere Zugriffszeit = (1 − p) · 100 ns + p · ' + (media.value === 'hdd' ? '8 ms' : '0,1 ms') + ' = **' + nf(eat, 0) + ' ns**.', 'Für höchstens 10 % Verlangsamung darf bei einer Festplatte nur etwa **1 von 800.000** Zugriffen einen Seitenfehler auslösen.', 'Deshalb ist die **Seitenersetzungsstrategie** so wichtig (möglichst Seiten verdrängen, die bald nicht gebraucht werden: Clock, Aging, WSClock) – und deshalb ist **Swapping** ganzer Prozesse so langsam. Ist zu wenig RAM da, lagert das System nur noch ein und aus: **Thrashing**.']),
      satzBox('Seitenfehler sind teuer, weil der Datenträger um Größenordnungen (Festplatte ca. 100.000-mal) langsamer ist als der RAM; schon eine sehr kleine Fehlerrate dominiert die mittlere Zugriffszeit. Gute **Seitenersetzung** und genug RAM halten die Rate klein.'));
  }
  main.append(ucCard(h('div', { class: 'uctrl' }, p.el, h('label', { class: 'uslider' }, h('span', null, 'Datenträger'), media)), box));
  paint();
});

/* ---------- 9 · RISC vs. CISC ---------- */
route(/^\/sim\/risc$/, main => {
  simIntro(main, 'RISC vs. CISC: warum im Smartphone ARM steckt', 'Ursache: CISC **interpretiert** Befehle per Microcode in **mehreren Takten**, RISC führt jeden Befehl in **einem** Takt aus. Wirkung: Für dieselbe Arbeit braucht RISC einen **niedrigeren Takt** – und spart damit Energie.');
  const cpi = uSlider('CISC: Takte pro Befehl (Microcode)', 2, 8, 0.5, 4, v => nf(v), paint);
  const more = uSlider('RISC braucht mehr Befehle', 0, 100, 5, 30, v => '+' + v + ' %', paint, { hint: 'einfache Befehle → längeres Programm' });
  const box = h('div');
  function paint() {
    const fC = cpi.v, fR = 1 + more.v / 100, ratio = fR / fC;
    box.innerHTML = '';
    box.append(h('p', { class: 'small muted' }, 'Gleiche Aufgabe in gleicher Zeit: Welcher Takt ist nötig? (CISC = 100 %)'),
      hbars([['CISC', 100, UC.red, '100 % Takt'], ['RISC', ratio * 100, UC.grn, nf(ratio * 100, 0) + ' % Takt']], 100),
      hbars([['Energie CISC', 100, UC.red, '100 %'], ['Energie RISC', ratio ** 3 * 100, UC.grn, nf(ratio ** 3 * 100, 0) + ' %']], 100),
      h('p', { class: 'small muted' }, 'Energie vereinfacht ∝ Takt³ (höherer Takt braucht auch höhere Spannung) – nur zur Veranschaulichung, keine Vorlesungsformel.'),
      whyBox(['CISC (x86, ~300 Befehle): Die CPU **interpretiert** jeden Befehl per **Microcode** und braucht im Mittel ' + nf(fC) + ' Takte.', 'RISC (ARM, ~100 Befehle): **fest verdrahtet**, **ein Takt** pro Befehl – auch wenn das Programm ' + more.v + ' % mehr Befehle hat.', 'Für dieselbe Arbeit reicht daher ein Takt von **' + nf(ratio * 100, 0) + ' %**.', 'Niedrigerer Takt → **weniger Energie und Wärme** → längere Akkulaufzeit, **passive Kühlung** → Smartphones, Tablets, IoT, Apple M1.', 'Deshalb arbeiten auch moderne x86-CPUs **intern RISC-artig** und übersetzen die CISC-Befehle.']),
      satzBox('**RISC** hat wenige einfache Befehle, die **ohne Microcode in einem Takt** ausgeführt werden; bei gleichem Takt mehr Leistung, also reicht ein **niedrigerer Takt** → weniger **Energiebedarf und Wärme** – ideal für mobile Endgeräte.'));
  }
  main.append(ucCard(h('div', { class: 'uctrl' }, cpi.el, more.el), box));
  paint();
});
