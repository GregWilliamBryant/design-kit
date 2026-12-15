/**
 * Four-direction pan and zoom. Mouse drag, wheel and trackpad (both axes), Ctrl/Cmd+wheel zoom,
 * touch drag with inertia, pinch, keyboard. A press that moves under 4px stays a normal click,
 * so links and buttons inside the content keep working.
 *
 *   const pz = panzoom(viewport, content, {bounds:{x,y,w,h}, min:.05, max:2, onChange(view){}});
 *   pz.fit(rect?, {pad, animate})  pz.flyTo(rect)  pz.zoomBy(f)  pz.panBy(dx,dy)  pz.set({x,y,z}, animate)
 *   pz.view -> {x,y,z}   (screen = content*z + {x,y})   pz.destroy()
 */
import { reducedMotion } from './ui.js';

export function panzoom(viewport, content, opts = {}) {
  const { bounds, min = 0.05, max = 2, onChange = () => {}, keyboard = true } = opts;
  let x = 0, y = 0, z = 1, raf = 0, anim = 0, inertia = 0;
  const pointers = new Map();
  let start = null, moved = false, last = null, velocity = { x: 0, y: 0 }, space = false;

  Object.assign(viewport.style, { overflow: 'hidden', touchAction: 'none', cursor: 'grab' });
  Object.assign(content.style, { position: 'absolute', left: '0', top: '0', transformOrigin: '0 0' });
  if (!viewport.hasAttribute('tabindex')) viewport.tabIndex = 0;

  const clampZ = v => Math.min(max, Math.max(min, v));
  function clamp() {
    if (!bounds) return;
    const w = viewport.clientWidth, hh = viewport.clientHeight, m = Math.min(400, w / 2, hh / 2);
    x = Math.min(w - m - bounds.x * z, Math.max(m - (bounds.x + bounds.w) * z, x));
    y = Math.min(hh - m - bounds.y * z, Math.max(m - (bounds.y + bounds.h) * z, y));
  }
  function apply() {
    clamp();
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      content.style.transform = `translate3d(${x}px,${y}px,0) scale(${z})`;
      onChange({ x, y, z });
    });
  }
  const stop = () => { cancelAnimationFrame(anim); cancelAnimationFrame(inertia); };
  function set(v, animate = false) {
    stop();
    const to = { x: v.x ?? x, y: v.y ?? y, z: clampZ(v.z ?? z) };
    if (!animate || reducedMotion()) { ({ x, y, z } = to); return apply(); }
    const from = { x, y, z }, t0 = performance.now();
    const step = t => {
      const k = Math.max(0, Math.min(1, (t - t0) / 320)), e = 1 - (1 - k) ** 3;
      z = from.z + (to.z - from.z) * e; x = from.x + (to.x - from.x) * e; y = from.y + (to.y - from.y) * e;
      apply(); if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  /** Glide to a view by zooming out over the ground between, then back in. Moves the centre in world space. */
  function swoop(v, { ms } = {}) {
    stop();
    const w = viewport.clientWidth, hh = viewport.clientHeight;
    const to = { z: clampZ(v.z ?? z), x: v.x ?? x, y: v.y ?? y };
    if (reducedMotion()) { ({ x, y, z } = to); return apply(); }
    const c0 = { x: (w / 2 - x) / z, y: (hh / 2 - y) / z }, c1 = { x: (w / 2 - to.x) / to.z, y: (hh / 2 - to.y) / to.z };
    const lo = Math.min(z, to.z), dist = Math.hypot(c1.x - c0.x, c1.y - c0.y) * lo;
    const l0 = Math.log(z), l1 = Math.log(to.z);
    // The further the trip, the further out the camera rises (never past the zoom floor).
    const dip = Math.min(Math.log(lo / min), Math.log(1 + 2.2 * Math.min(1.5, dist / Math.max(w, hh))));
    const dur = ms ?? Math.min(1500, 650 + dist * 0.35), t0 = performance.now();
    const step = t => {
      const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      z = clampZ(Math.exp(l0 + (l1 - l0) * e - dip * Math.sin(Math.PI * k)));
      x = w / 2 - (c0.x + (c1.x - c0.x) * e) * z; y = hh / 2 - (c0.y + (c1.y - c0.y) * e) * z;
      apply(); if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function fit(rect = bounds, { pad = 64, animate = false, maxZ = 1 } = {}) {
    const w = viewport.clientWidth, hh = viewport.clientHeight;
    const nz = clampZ(Math.min(maxZ, (w - pad * 2) / rect.w, (hh - pad * 2) / rect.h));
    set({ z: nz, x: (w - rect.w * nz) / 2 - rect.x * nz, y: (hh - rect.h * nz) / 2 - rect.y * nz }, animate);
  }
  function zoomAt(f, cx, cy) {
    const nz = clampZ(z * f), k = nz / z;
    x = cx - (cx - x) * k; y = cy - (cy - y) * k; z = nz; apply();
  }
  const zoomBy = f => { stop(); zoomAt(f, viewport.clientWidth / 2, viewport.clientHeight / 2); };
  const panBy = (dx, dy) => { stop(); x += dx; y += dy; apply(); };
  const local = e => { const r = viewport.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  const onDown = e => {
    if (e.button > 1 || e.target.closest('input,textarea,select,[data-nopan]')) return;
    stop(); pointers.set(e.pointerId, local(e));
    if (pointers.size === 1) { start = local(e); last = { ...start, t: e.timeStamp }; moved = false; velocity = { x: 0, y: 0 }; }
  };
  const onMove = e => {
    if (!pointers.has(e.pointerId)) return;
    const p = local(e), prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, p);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const other = a === p ? b : a;
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y), d1 = Math.hypot(p.x - other.x, p.y - other.y);
      x += (p.x - prev.x) / 2; y += (p.y - prev.y) / 2; moved = true;
      return zoomAt(d1 / (d0 || 1), (p.x + other.x) / 2, (p.y + other.y) / 2);
    }
    if (!moved && Math.hypot(p.x - start.x, p.y - start.y) < 4) return;
    if (!moved) { moved = true; viewport.setPointerCapture(e.pointerId); viewport.style.cursor = 'grabbing'; }
    const dt = Math.max(1, e.timeStamp - last.t);
    velocity = { x: (p.x - last.x) / dt, y: (p.y - last.y) / dt }; last = { ...p, t: e.timeStamp };
    x += p.x - prev.x; y += p.y - prev.y; apply();
  };
  const onUp = e => {
    if (!pointers.delete(e.pointerId) || pointers.size) return;
    viewport.style.cursor = 'grab';
    if (e.pointerType === 'touch' && moved && !reducedMotion() && e.timeStamp - last.t < 80) {
      let { x: vx, y: vy } = velocity, t = performance.now();
      const glide = now => {
        const dt = now - t; t = now; x += vx * dt; y += vy * dt; vx *= 0.93; vy *= 0.93; apply();
        if (Math.hypot(vx, vy) > 0.02) inertia = requestAnimationFrame(glide);
      };
      inertia = requestAnimationFrame(glide);
    }
  };
  // A drag must not also click what was under the pointer.
  const onClick = e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
  const onWheel = e => {
    e.preventDefault(); stop();
    const unit = e.deltaMode === 1 ? 16 : 1, p = local(e);
    if (e.ctrlKey || e.metaKey) return zoomAt(Math.exp(-Math.max(-50, Math.min(50, e.deltaY * unit)) * 0.01), p.x, p.y);
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX, dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY;
    panBy(-dx * unit, -dy * unit);
  };
  const onKey = e => {
    if (!keyboard || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return;
    const s = e.shiftKey ? 480 : 120;
    const k = { ArrowLeft: () => panBy(s, 0), ArrowRight: () => panBy(-s, 0), ArrowUp: () => panBy(0, s), ArrowDown: () => panBy(0, -s),
      '+': () => zoomBy(1.25), '=': () => zoomBy(1.25), '-': () => zoomBy(0.8), '0': () => fit(bounds, { animate: true }),
      '1': () => zoomBy(1 / z) }[e.key];
    if (k) { e.preventDefault(); k(); }
  };
  const noDrag = e => e.preventDefault();

  viewport.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  viewport.addEventListener('click', onClick, true);
  viewport.addEventListener('wheel', onWheel, { passive: false });
  viewport.addEventListener('dragstart', noDrag);
  document.addEventListener('keydown', onKey);
  apply();

  return {
    set, swoop, fit, zoomBy, panBy,
    flyTo: (rect, o = {}) => fit(rect, { animate: true, ...o }),
    get view() { return { x, y, z }; },
    destroy() {
      stop(); cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      document.removeEventListener('keydown', onKey);
      viewport.removeEventListener('pointerdown', onDown); viewport.removeEventListener('click', onClick, true);
      viewport.removeEventListener('wheel', onWheel); viewport.removeEventListener('dragstart', noDrag);
    }
  };
}
