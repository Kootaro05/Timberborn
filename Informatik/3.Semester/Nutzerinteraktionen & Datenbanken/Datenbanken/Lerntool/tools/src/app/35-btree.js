/* =====================================================================
   35-btree.js · B-Baum der Ordnung m (Bayer/McCreight 1972) wie in der
   Vorlesung 07: Seiten mit m…2m Schlüsseln (Wurzel 1…2m).
   Einfügen: Überlauf → erste m bleiben, letzte m in neue Seite, mittleres
   Element wandert in den Vater (Baum wächst an der Wurzel).
   Löschen: im Blatt direkt; in innerer Seite durch das nächstkleinere
   Element (größtes im linken Teilbaum) ersetzen. Unterlauf → Ausgleichen
   (Nachbar hat > m) oder Vereinigung mit Vaterelement (Baum schrumpft an
   der Wurzel).
   Alle Funktionen arbeiten auf Kopien und protokollieren jeden Schritt.
   ===================================================================== */
const BT = (() => {
  const leaf = n => !n.c.length;
  const clone = n => ({ k: n.k.slice(), c: n.c.map(clone) });
  const empty = () => null;

  /* Ebenen-Notation: "4 8 / 2 | 6 | 10 / 1 | 3 | 5 | 7 | 9 | 11 12" */
  function levels(root) {
    if (!root) return [];
    const out = []; let lv = [root];
    while (lv.length) { out.push(lv.map(n => n.k.slice())); lv = lv.flatMap(n => n.c); }
    return out;
  }
  const str = root => root ? levels(root).map(l => l.map(p => p.join(' ')).join(' | ')).join(' / ') : '(leer)';
  function parse(s) {
    const t = String(s || '').trim().replace(/[\[\]()]/g, ' ');
    if (!t) return null;
    return t.split('/').map(l => l.split('|').map(p => p.trim().split(/[\s,;]+/).filter(Boolean).map(Number)));
  }
  function sameLevels(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  function childIndex(n, key) { let i = 0; while (i < n.k.length && key > n.k[i]) i++; return i; }
  function contains(root, key) {
    let n = root; const path = [];
    while (n) { path.push(n); const i = n.k.indexOf(key); if (i >= 0) return path; if (leaf(n)) return null; n = n.c[childIndex(n, key)]; }
    return null;
  }

  /* ---------- Einfügen ---------- */
  function insert(root0, key, m, log) {
    const say = (t, kind, hl) => log && log.push({ t, kind, tree: clone(root), hl: hl || [] });
    if (!root0) { const root = { k: [key], c: [] }; log && log.push({ t: 'Leerer Baum → neue Wurzelseite [' + key + '].', kind: 'ins', tree: clone(root), hl: [key] }); return root; }
    let root = clone(root0);
    if (contains(root, key)) { say(key + ' ist schon im Baum – nichts zu tun.', 'info'); return root; }
    const path = []; let n = root;
    while (!leaf(n)) { const i = childIndex(n, key); path.push([n, i]); n = n.c[i]; }
    n.k.splice(childIndex(n, key), 0, key);
    if (n.k.length <= 2 * m) { say(key + ' in Blattseite einsortiert (' + n.k.length + ' ≤ 2m = ' + 2 * m + ' Schlüssel).', 'ins', [key]); return root; }
    say(key + ' einsortiert → Überlauf: Seite hat ' + n.k.length + ' > 2m = ' + 2 * m + ' Schlüssel.', 'over', [key]);
    while (n.k.length > 2 * m) {
      const mid = n.k[m];
      const right = { k: n.k.slice(m + 1), c: n.c.slice(m + 1) };
      n.k = n.k.slice(0, m); n.c = n.c.slice(0, m + 1);
      if (!path.length) {
        root = { k: [mid], c: [n, right] };
        say('Split: [' + n.k.join(' ') + '] bleibt, [' + right.k.join(' ') + '] neue Seite, ' + mid + ' wird neue Wurzel → Baum wächst um eine Ebene.', 'split', [mid]);
        return root;
      }
      const [p, i] = path.pop();
      p.k.splice(i, 0, mid); p.c.splice(i + 1, 0, right);
      say('Split: erste m = [' + n.k.join(' ') + '] bleiben, letzte m = [' + right.k.join(' ') + '] in neue Seite, mittleres Element ' + mid + ' wandert in den Vater.', 'split', [mid]);
      n = p;
      if (n.k.length > 2 * m) say('Vaterseite läuft jetzt über (' + n.k.length + ' Schlüssel) → weiter splitten.', 'over', [mid]);
    }
    return root;
  }

  /* ---------- Löschen ----------
     pref: 'L' = zuerst linken Nachbarn prüfen (Standard), 'R' = zuerst rechten */
  function remove(root0, key, m, log, pref = 'L') {
    let root = clone(root0);
    const say = (t, kind, hl) => log && log.push({ t, kind, tree: clone(root), hl: hl || [] });
    if (!root) { say('Baum ist leer.', 'info'); return root; }
    const path = []; let n = root;
    while (true) {
      const j = n.k.indexOf(key);
      if (j >= 0) break;
      if (leaf(n)) { say(key + ' ist nicht im Baum.', 'info'); return root; }
      const i = childIndex(n, key); path.push([n, i]); n = n.c[i];
    }
    const j = n.k.indexOf(key);
    if (leaf(n)) {
      n.k.splice(j, 1);
      say(key + ' aus Blattseite gelöscht.', 'del');
    } else {
      // nächstkleineres Element: größtes Element im linken Teilbaum
      path.push([n, j]); let q = n.c[j];
      while (!leaf(q)) { path.push([q, q.c.length - 1]); q = q.c[q.c.length - 1]; }
      const pred = q.k.pop();
      n.k[j] = pred;
      say(key + ' liegt auf einer inneren Seite → durch das nächstkleinere Element ' + pred + ' aus der Blattseite ersetzt.', 'del', [pred]);
      n = q;
    }
    // Unterlauf behandeln (rekursiv nach oben)
    while (n !== root && n.k.length < m) {
      const [p, i] = path.pop();
      const L = i > 0 ? p.c[i - 1] : null, R = i < p.c.length - 1 ? p.c[i + 1] : null;
      say('Unterlauf: Seite hat nur ' + n.k.length + ' < m = ' + m + ' Schlüssel.', 'under');
      const order = pref === 'R' ? [['R', R], ['L', L]] : [['L', L], ['R', R]];
      const rich = order.find(([, s]) => s && s.k.length > m);
      if (rich) {
        const [side, s] = rich;
        const li = side === 'L' ? i - 1 : i, A = p.c[li], B = p.c[li + 1];
        const keys = [...A.k, p.k[li], ...B.k], kids = [...A.c, ...B.c];
        const mid = Math.floor(keys.length / 2);
        A.k = keys.slice(0, mid); B.k = keys.slice(mid + 1); p.k[li] = keys[mid];
        if (kids.length) { A.c = kids.slice(0, mid + 1); B.c = kids.slice(mid + 1); }
        say('Ausgleichen mit dem ' + (side === 'L' ? 'linken' : 'rechten') + ' Nachbarn (' + s.k.length + ' > m): Elemente beider Seiten + Vaterelement neu verteilt, ' + keys[mid] + ' steht jetzt im Vater.', 'bal', [keys[mid]]);
        break;
      }
      const side = order.find(([, s]) => s)[0];
      const li = side === 'L' ? i - 1 : i, A = p.c[li], B = p.c[li + 1], sep = p.k[li];
      A.k = [...A.k, sep, ...B.k]; A.c = [...A.c, ...B.c];
      p.k.splice(li, 1); p.c.splice(li + 1, 1);
      if (p === root && !p.k.length) { root = A; say('Vereinigung mit dem ' + (side === 'L' ? 'linken' : 'rechten') + ' Nachbarn, Vaterelement ' + sep + ' heruntergezogen. Wurzel ist leer → entfällt, Baum schrumpft um eine Ebene.', 'merge', [sep]); break; }
      say('Vereinigung mit dem ' + (side === 'L' ? 'linken' : 'rechten') + ' Nachbarn (nur m Schlüssel): Vaterelement ' + sep + ' heruntergezogen → [' + A.k.join(' ') + '].', 'merge', [sep]);
      n = p;
    }
    if (root && !root.k.length) root = root.c[0] || null;
    return root;
  }

  /* Alle zulässigen Ergebnisse (Nachbar links oder rechts zuerst) */
  function removeVariants(root, key, m) {
    const a = remove(root, key, m, null, 'L'), b = remove(root, key, m, null, 'R');
    return str(a) === str(b) ? [a] : [a, b];
  }
  function build(seq, m, log) { let r = null; seq.forEach(k => { if (log) log.push({ t: '— Einfügen ' + k + ' —', kind: 'head', op: 'ins', key: k }); r = insert(r, k, m, log); }); return r; }
  function check(root, m) {
    // B-Baum-Kriterien prüfen (für Tests)
    const errs = []; let leafDepth = -1;
    (function walk(n, d, lo, hi) {
      if (n !== root && (n.k.length < m || n.k.length > 2 * m)) errs.push('Seite [' + n.k + '] verletzt m…2m');
      if (n.k.some((x, i) => i && x <= n.k[i - 1])) errs.push('unsortiert');
      if (n.k.some(x => (lo != null && x <= lo) || (hi != null && x >= hi))) errs.push('Suchbaum verletzt');
      if (leaf(n)) { if (leafDepth < 0) leafDepth = d; else if (leafDepth !== d) errs.push('Blätter ungleich tief'); }
      else { if (n.c.length !== n.k.length + 1) errs.push('i+1 Nachfolger verletzt'); n.c.forEach((c, i) => walk(c, d + 1, i ? n.k[i - 1] : lo, i < n.k.length ? n.k[i] : hi)); }
    })(root, 0, null, null);
    return errs;
  }
  return { insert, remove, removeVariants, build, levels, str, parse, sameLevels, clone, check, contains };
})();
