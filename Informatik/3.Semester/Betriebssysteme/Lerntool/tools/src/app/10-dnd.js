/* =====================================================================
   10-dnd.js · Drag & Drop mit Pointer-Events (Maus, Touch, Stift)
   Zwei Bedienwege, beide gleichwertig:
     1. Baustein ziehen und auf ein Ziel fallen lassen
     2. Baustein antippen (wird markiert), dann Ziel antippen
   Ziele tragen data-drop="schlüssel", Bausteine sind .tok mit data-tok="id".
   ===================================================================== */

function tokenEl(id, text, extra) {
  return h('button', { type: 'button', class: 'tok' + (extra ? ' ' + extra : ''), 'data-tok': id, html: fmt(text) });
}

function dndScope(root, cb) {
  let drag = null, justDragged = false, scrollTimer = null;

  function targetAt(x, y) {
    const el = document.elementFromPoint(x, y);
    const t = el && el.closest('[data-drop]');
    return t && root.contains(t) ? t : null;
  }
  function setHot(t) {
    if (drag.hot && drag.hot !== t) drag.hot.classList.remove('hot');
    drag.hot = t; if (t) t.classList.add('hot');
  }
  function autoScroll() {
    if (!drag || !drag.active) return;
    const y = drag.y, m = 70;
    if (y < m) window.scrollBy(0, -Math.ceil((m - y) / 5));
    else if (y > innerHeight - m) window.scrollBy(0, Math.ceil((y - innerHeight + m) / 5));
  }

  root.addEventListener('pointerdown', e => {
    const tok = e.target.closest('.tok');
    if (!tok || !root.contains(tok) || tok.disabled || e.button > 0) return;
    drag = { tok, id: tok.dataset.tok, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, active: false, pid: e.pointerId };
    try { tok.setPointerCapture(e.pointerId); } catch (_) {}
  });
  root.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pid) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
      drag.active = true;
      const r = drag.tok.getBoundingClientRect();
      drag.dx = drag.sx - r.left; drag.dy = drag.sy - r.top;
      drag.ghost = drag.tok.cloneNode(true);
      drag.ghost.classList.add('ghost'); drag.ghost.classList.remove('sel');
      drag.ghost.style.width = r.width + 'px';
      document.body.appendChild(drag.ghost);
      drag.tok.classList.add('dragging');
      scrollTimer = setInterval(autoScroll, 30);
    }
    drag.ghost.style.left = (e.clientX - drag.dx) + 'px';
    drag.ghost.style.top = (e.clientY - drag.dy) + 'px';
    setHot(targetAt(e.clientX, e.clientY));
    e.preventDefault();
  });
  function end(e, cancel) {
    if (!drag || e.pointerId !== drag.pid) return;
    clearInterval(scrollTimer);
    if (drag.active) {
      const t = cancel ? null : targetAt(e.clientX, e.clientY);
      if (drag.hot) drag.hot.classList.remove('hot');
      drag.ghost.remove(); drag.tok.classList.remove('dragging');
      justDragged = true; setTimeout(() => { justDragged = false; }, 60);
      if (t) cb.drop(drag.id, t.dataset.drop, t);
    }
    drag = null;
  }
  root.addEventListener('pointerup', e => end(e, false));
  root.addEventListener('pointercancel', e => end(e, true));

  root.addEventListener('click', e => {
    if (justDragged) { e.preventDefault(); e.stopPropagation(); return; }
    const tok = e.target.closest('.tok');
    if (tok && root.contains(tok)) { if (!tok.disabled) cb.tapToken(tok.dataset.tok, tok); return; }
    const t = e.target.closest('[data-drop]');
    if (t && root.contains(t)) cb.tapTarget(t.dataset.drop, t);
  });
}

/* ---------- Sortierbare Liste (Ablauf-Sortierer) ---------- */
function sortable(list, onChange) {
  let drag = null;
  list.addEventListener('pointerdown', e => {
    const hdl = e.target.closest('.hdl');
    if (!hdl || e.button > 0) return;
    const item = hdl.closest('.sortitem');
    drag = { item, pid: e.pointerId, y: e.clientY };
    item.classList.add('drag');
    try { hdl.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  list.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pid) return;
    drag.y = e.clientY;
    const items = $$('.sortitem', list).filter(i => i !== drag.item);
    let before = null;
    for (const it of items) {
      const r = it.getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) { before = it; break; }
    }
    const cur = drag.item.nextElementSibling;
    if (before !== cur) {
      const first = new Map(items.map(i => [i, i.getBoundingClientRect().top]));
      list.insertBefore(drag.item, before);
      items.forEach(i => { // FLIP-Animation
        const dy = first.get(i) - i.getBoundingClientRect().top;
        if (dy) { i.style.transform = 'translateY(' + dy + 'px)'; i.style.transition = 'none'; requestAnimationFrame(() => { i.style.transition = 'transform .15s'; i.style.transform = ''; }); }
      });
      onChange && onChange();
    }
    if (e.clientY < 70) window.scrollBy(0, -8); else if (e.clientY > innerHeight - 70) window.scrollBy(0, 8);
  });
  const end = e => { if (drag && e.pointerId === drag.pid) { drag.item.classList.remove('drag'); drag = null; onChange && onChange(); } };
  list.addEventListener('pointerup', end);
  list.addEventListener('pointercancel', end);
  list.addEventListener('click', e => {
    const b = e.target.closest('.mv button'); if (!b) return;
    const item = b.closest('.sortitem');
    if (b.dataset.d === 'up' && item.previousElementSibling) list.insertBefore(item, item.previousElementSibling);
    if (b.dataset.d === 'down' && item.nextElementSibling) list.insertBefore(item.nextElementSibling, item);
    onChange && onChange();
    b.focus();
  });
}
