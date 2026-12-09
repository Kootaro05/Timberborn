/* =====================================================================
   44-er.js · ER → Relationen: Abbildungsregeln einer binären Beziehung
   (Vorlesung 03, Abbildungsregeln + Verschmelzen bei [1,1])
   ===================================================================== */
const ER_IV = ['[0,1]', '[1,1]', '[0,*]', '[1,*]'];
const ER_PRESETS = [
  { n: 'Erzeuger produziert Wein (1:n)', e1: 'ERZEUGER', k1: 'Weingut', a1: 'Adresse', e2: 'WEIN', k2: 'WName', a2: 'Farbe, Jahrgang', r: 'PRODUZIERT', ra: '', i1: '[0,*]', i2: '[1,1]' },
  { n: 'Wein enthält Rebsorte (n:m)', e1: 'WEIN', k1: 'WName', a1: 'Farbe', e2: 'REBSORTE', k2: 'Sortenname', a2: 'Farbe', r: 'ENTHÄLT', ra: 'Anteil', i1: '[1,*]', i2: '[0,*]' },
  { n: 'Erzeuger besitzt Lizenz (1:1)', e1: 'ERZEUGER', k1: 'Weingut', a1: 'Adresse', e2: 'LIZENZ', k2: 'LizenzNo', a2: 'HektoLiter', r: 'BESITZT', ra: '', i1: '[0,1]', i2: '[1,1]' },
  { n: 'Niederlassung besitzt Lizenz (04-04)', e1: 'Niederlassung', k1: 'NID', a1: 'Straße, PLZ, Ort', e2: 'Lizenz', k2: 'Nummer', a2: 'Anzahl', r: 'besitzt', ra: '', i1: '[1,1]', i2: '[1,1]' },
  { n: 'Fahrzeugtyp ist zugeordnet Auto (04-04)', e1: 'Fahrzeugtyp', k1: 'Bezeichnung', a1: '', e2: 'Auto', k2: 'NID, AID', a2: '', r: 'ist_zugeordnet', ra: '', i1: '[0,*]', i2: '[1,1]' },
  { n: 'Erzeuger sitzt in Anbaugebiet', e1: 'ERZEUGER', k1: 'Weingut', a1: 'Adresse', e2: 'ANBAUGEBIET', k2: 'Name', a2: 'Region', r: 'SITZT_IN', ra: '', i1: '[0,1]', i2: '[0,*]' }
];
function erMap(c) {
  const list = s => s.split(',').map(x => x.trim()).filter(Boolean);
  const K1 = list(c.k1), K2 = list(c.k2), A1 = list(c.a1), A2 = list(c.a2), RA_ = list(c.ra);
  const max1 = c.i1.includes('*') ? '*' : '1', max2 = c.i2.includes('*') ? '*' : '1';
  const min1 = c.i1[1], min2 = c.i2[1];
  const kind = max1 === '*' && max2 === '*' ? 'n:m' : max1 === '1' && max2 === '1' ? '1:1' : '1:n';
  const u = a => '<u>' + esc(a) + '</u>', fk = (a, to) => '<span class="fk">' + esc(a) + ' → ' + esc(to) + '</span>';
  const ent = (n, K, A, extra = []) => '<b>' + esc(n) + '</b>(' + [...K.map(u), ...A.map(esc), ...extra].join(', ') + ')';
  // Direkte Abbildung
  let relKey, rel;
  const rk = (K, to, isKey) => K.map(k => isKey ? '<u>' + fk(k, to) + '</u>' : fk(k, to));
  if (kind === 'n:m') { relKey = 'P₁ ∪ P₂ (' + [...K1, ...K2].join(', ') + ')'; rel = '<b>' + esc(c.r) + '</b>(' + [...rk(K1, c.e1, 1), ...rk(K2, c.e2, 1), ...RA_.map(esc)].join(', ') + ')'; }
  else if (kind === '1:n') {
    const oneIs1 = max1 === '1'; // Seite mit [_,1] liefert den Schlüssel
    relKey = 'Schlüssel der [_,1]-Seite: ' + (oneIs1 ? K1 : K2).join(', ') + ' (' + (oneIs1 ? c.e1 : c.e2) + ')';
    rel = '<b>' + esc(c.r) + '</b>(' + [...rk(K1, c.e1, oneIs1), ...rk(K2, c.e2, !oneIs1), ...RA_.map(esc)].join(', ') + ')';
  } else { relKey = 'P₁ und P₂ sind beide Schlüssel: ' + K1.join(', ') + ' (Primär), ' + K2.join(', ') + ' (unique)'; rel = '<b>' + esc(c.r) + '</b>(' + [...rk(K1, c.e1, 1), ...rk(K2, c.e2, 0).map(x => x + '<sup>unique</sup>'), ...RA_.map(esc)].join(', ') + ')'; }
  const direct = [ent(c.e1, K1, A1), ent(c.e2, K2, A2), rel];
  // Verschmelzen
  let merged = direct.slice(), why = [];
  if (kind === 'n:m') why.push('n:m-Beziehungen werden **immer** eigene Relation mit kombiniertem Schlüssel P₁ ∪ P₂ – nichts zu verschmelzen.');
  else if (kind === '1:n') {
    const side = max1 === '1' ? 1 : 2, mn = side === 1 ? min1 : min2;
    const [E, K, A, O, OK] = side === 1 ? [c.e1, K1, A1, c.e2, K2] : [c.e2, K2, A2, c.e1, K1];
    if (mn === '1') {
      merged = [side === 1 ? ent(c.e2, K2, A2) : ent(c.e1, K1, A1), ent(E, K, A, [...OK.map(k => fk(k, O)), ...RA_.map(esc)])];
      why.push('Die [1,1]-Seite (' + E + ') nimmt an **genau einer** Beziehung teil → Beziehung in ' + E + ' integrieren: Fremdschlüssel ' + OK.join(', ') + ' → ' + O + ', **not null**.');
    } else why.push('Die [_,1]-Seite ist **[0,1]** → beim Verschmelzen hätte der Fremdschlüssel Nullwerte (**Nullwert-Anomalie**) → eigene Relation bleibt.');
  } else {
    if (min1 === '1' && min2 === '1') { merged = [ent(c.e1 + '_' + c.e2, K1, A1, [...K2.map(k => esc(k) + '<sup>unique</sup>'), ...A2.map(esc), ...RA_.map(esc)])]; why.push('1:1 mit **[1,1] auf beiden Seiten** → alle drei Schemata zu **einem** verschmelzen; ' + K2.join(', ') + ' bleibt Schlüsselkandidat (unique).'); }
    else if (min1 === '1' || min2 === '1') {
      const [E, K, A, O, OK, OA] = min1 === '1' ? [c.e1, K1, A1, c.e2, K2, A2] : [c.e2, K2, A2, c.e1, K1, A1];
      merged = [ent(O, OK, OA), ent(E, K, A, [...OK.map(k => fk(k, O) + '<sup>unique</sup>'), ...RA_.map(esc)])];
      why.push('Nur ' + E + ' hat **[1,1]** → Beziehung in ' + E + ' integrieren, Fremdschlüssel **unique** (1:1). Auf der [0,1]-Seite nicht verschmelzen (Nullwerte).');
    } else why.push('1:1 mit **[0,1]** auf beiden Seiten → Verschmelzen brächte Nullwerte in Schlüsselkandidaten → mehrere Relationenschemata sind besser.');
  }
  if ((c.i1 === '[1,*]' || c.i2 === '[1,*]')) why.push('**[1,*]** („mindestens eins“) lässt sich mit Schlüsseln/Fremdschlüsseln nicht erzwingen – nur mit zusätzlichen Integritätsbedingungen (z. B. Trigger).');
  return { kind, relKey, direct, merged, why };
}
route(/^\/sim\/er$/, main => {
  simIntro(main, 'ER → Relationen: Abbildungsregeln', 'Intervallnotation **[min,max]** steht an der Linie des Entity-Typs und sagt, an **wie vielen Beziehungen ein Entity** teilnimmt. Die Seite mit **[_,1]** ist in Chen-Notation die **n-Seite** und liefert bei 1:n den Schlüssel.');
  const c = { ...ER_PRESETS[0] };
  const preset = h('select', null, ER_PRESETS.map((p, i) => h('option', { value: i }, p.n)));
  const f = {};
  const inp = (k, w) => { f[k] = h('input', { type: 'text', value: c[k], style: { width: w || '130px' }, spellcheck: 'false' }); f[k].addEventListener('input', () => { c[k] = f[k].value; paint(); }); return f[k]; };
  const sel = k => { f[k] = h('select', null, ER_IV.map(v => h('option', { value: v }, v))); f[k].value = c[k]; f[k].addEventListener('change', () => { c[k] = f[k].value; paint(); }); return f[k]; };
  preset.addEventListener('change', () => { Object.assign(c, ER_PRESETS[preset.value]); Object.keys(f).forEach(k => { f[k].value = c[k]; }); paint(); });
  const pic = h('div'), out = h('div');
  function paint() {
    const r = erMap(c);
    G('_ermap', { w: 560, h: 150, nodes: [
      { id: 'e1', x: 10, y: 50, w: 150, h: 46, t: c.e1, sh: 'ent', k: 'accent', tip: 'Intervall ' + c.i1 + ': ein ' + c.e1 + '-Entity nimmt so oft an ' + c.r + ' teil.' },
      { id: 'r', x: 215, y: 40, w: 130, h: 66, t: c.r, sh: 'dia', tip: r.kind + '-Beziehung → Schlüssel der Beziehungsrelation: ' + r.relKey },
      { id: 'e2', x: 400, y: 50, w: 150, h: 46, t: c.e2, sh: 'ent', k: 'accent', tip: 'Intervall ' + c.i2 + ': ein ' + c.e2 + '-Entity nimmt so oft an ' + c.r + ' teil.' }],
      lines: [{ d: 'M160,73 L215,73' }, { d: 'M345,73 L400,73' }],
      texts: [{ x: 188, y: 64, t: c.i1, c: 'card' }, { x: 372, y: 64, t: c.i2, c: 'card' }, { x: 85, y: 125, t: 'Schlüssel: ' + c.k1, c: 'sm' }, { x: 475, y: 125, t: 'Schlüssel: ' + c.k2, c: 'sm' }, { x: 280, y: 130, t: r.kind + '-Beziehung', c: 'b' }, { x: 280, y: 20, t: c.e1 + ' nimmt ' + c.i1 + '-mal, ' + c.e2 + ' ' + c.i2 + '-mal teil', c: 'sm' }] });
    pic.innerHTML = ''; const gEl = renderGraphic('_ermap'); const sv = gEl.querySelector('svg'); if (sv) sv.style.minWidth = '0'; pic.appendChild(gEl);
    out.innerHTML = '';
    out.appendChild(h('div', { class: 'card' }, h('h3', null, '1 · Direkte Abbildung (je ein Schema für Entity- und Beziehungstyp)'), h('div', { class: 'schema', html: r.direct.join('<br>') }), h('p', { class: 'small muted', html: fmt('Schlüssel der Beziehungsrelation: ' + r.relKey) })));
    out.appendChild(h('div', { class: 'card', style: { marginTop: '12px' } }, h('h3', null, '2 · Minimal (nach Verschmelzen)'), h('div', { class: 'schema', html: r.merged.join('<br>') }), h('div', { html: ul(r.why) })));
  }
  main.appendChild(h('div', { class: 'card', style: { marginTop: '20px' } },
    h('div', { class: 'ctrl' }, h('label', null, 'Beispiel', preset)),
    h('div', { class: 'ctrl' }, h('label', null, 'Entity 1', inp('e1')), h('label', null, 'Schlüssel 1', inp('k1', '110px')), h('label', null, 'Attribute 1', inp('a1')), h('label', null, 'Intervall 1', sel('i1'))),
    h('div', { class: 'ctrl' }, h('label', null, 'Beziehung', inp('r')), h('label', null, 'Bez.-Attribute', inp('ra', '110px'))),
    h('div', { class: 'ctrl' }, h('label', null, 'Entity 2', inp('e2')), h('label', null, 'Schlüssel 2', inp('k2', '110px')), h('label', null, 'Attribute 2', inp('a2')), h('label', null, 'Intervall 2', sel('i2')))));
  main.appendChild(pic); main.appendChild(out);
  paint();
  main.appendChild(safeBox([
    'Jeder **Entity-Typ** → Relationenschema mit seinen Attributen, Schlüssel unterstrichen.',
    'Jeder **Beziehungstyp** → Relationenschema mit den **Primärschlüsseln der beteiligten Entity-Typen** (als Fremdschlüssel) + eigenen Attributen.',
    '**n:m** ([_,*]/[_,*]): Schlüssel P₁ ∪ P₂. **1:n** ([_,*]/[_,1]): Schlüssel der **[_,1]-Seite**. **1:1**: beide Schlüssel, einer Primär-, der andere **unique**.',
    '**Verschmelzen** nur bei **[1,1]**: [1,*] → Redundanz, [0,1] → Nullwerte (Nullwert-Anomalie).',
    '**Schwacher Entity-Typ**: übernimmt Schlüssel des starken als Fremdschlüssel, Schlüssel = P_stark ∪ partieller Schlüssel. **IST**: Spezialisierung bekommt Schlüssel der Oberklasse (zugleich FK). **Rekursiv**: Schlüssel umbenennen (von/nach). **n-stellig**: alle beteiligten Schlüssel.'
  ]));
});
