/** #/map: the whole language as one territory you pan and zoom, with minimap, edge signs and semantic zoom. */
import { panzoom } from './panzoom.js';
import { esc, reducedMotion } from './ui.js';
import { icon } from './icons.js';
import { pref } from './store.js';
import { COLUMNS, LINKS, tileHTML, renderPreview } from './map-data.js';
import { mountArt, fitCard } from './map-art.js';

const TW = 248, TH = 260, GAP = 20, PAD = 40, HEAD = 168, GH = 52, COLGAP = 200, ROWGAP = 140;
const NEAR = 0.46, MID = 0.36;
/** Smallest fit at which the whole map's area cards can still be read. */
const READABLE = 0.17;

/** Place every area, group and tile in world pixels. Groups share a shelf when they fit side by side. */
function layout(model) {
  const regions = [];
  let x = 0;
  const columns = COLUMNS.map(col => {
    const list = col.areas.map(id => model.byId[id]).filter(Boolean).map(area => {
      const w = col.cols * TW + (col.cols - 1) * GAP + PAD * 2;
      const groups = [];
      let cx = 0, y = HEAD, shelf = 0;
      // A group with sets becomes its own heading across the area, then one shelf per set.
      const shelves = area.groups.flatMap(g => g.subs ? [{ title: g.title, tiles: [], head: true }, ...g.subs.map(u => ({ title: u.title, tiles: u.tiles, sub: true }))] : [g]);
      for (const g of shelves) {
        if (g.head) { if (cx) { y += shelf + GAP; cx = 0; shelf = 0; } groups.push({ title: g.title, x: PAD, y, w: col.cols * TW + (col.cols - 1) * GAP, tiles: [], head: true }); y += GH + 4; continue; }
        const span = Math.min(col.cols, g.tiles.length), rows = Math.ceil(g.tiles.length / col.cols);
        if (cx && cx + span > col.cols) { y += shelf + GAP; cx = 0; shelf = 0; }
        const gx = PAD + cx * (TW + GAP), gy = y;
        groups.push({ title: g.title, sub: g.sub, x: gx, y: gy, w: span * TW + (span - 1) * GAP, tiles: g.tiles.map((t, i) => ({ t, x: gx + (i % col.cols) * (TW + GAP), y: gy + GH + Math.floor(i / col.cols) * (TH + GAP) })) });
        shelf = Math.max(shelf, GH + rows * (TH + GAP) - GAP);
        cx += span;
        if (cx >= col.cols) { y += shelf + GAP; cx = 0; shelf = 0; }
      }
      if (cx) y += shelf + GAP;
      return { area, x, w, h: y - GAP + PAD, ch: y - GAP + PAD, groups };
    });
    x += (list[0]?.w || 0) + COLGAP;
    return list;
  });
  const H = Math.max(...columns.map(l => l.reduce((s, r) => s + r.h, (l.length - 1) * ROWGAP)));
  // Cards grow to fill their column, shortest first, so the territory has no dead ground.
  columns.forEach(list => {
    const room = H - (list.length - 1) * ROWGAP;
    const tall = list.map(r => r.h).sort((a, b) => b - a);
    let level = room / list.length, rest = room, n = list.length;
    for (const h of tall) { if (h <= level) break; rest -= h; level = rest / --n; }
    let y = 0;
    list.forEach(r => { r.h = Math.max(r.h, level); r.y = y; y += r.h + ROWGAP; });
    regions.push(...list);
  });
  // Start first so the first Tab lands in it.
  regions.sort((a, b) => (b.area.id === 'start') - (a.area.id === 'start') || a.area.index - b.area.index);
  return { regions, W: x - COLGAP, H };
}

function paths(regions) {
  const by = Object.fromEntries(regions.map(r => [r.area.id, r]));
  return LINKS.filter(l => by[l[0]] && by[l[1]]).map(([from, to, words]) => {
    const a = by[from], b = by[to];
    let p, q, c1, c2;
    if (a.x !== b.x) {
      const [l, r] = a.x < b.x ? [a, b] : [b, a];
      const top = Math.max(l.y, r.y), bot = Math.min(l.y + l.h, r.y + r.h);
      const y1 = bot - top > 120 ? (top + bot) / 2 : Math.max(l.y + 80, Math.min(l.y + l.h - 80, r.y + r.h / 2));
      const y2 = bot - top > 120 ? y1 : Math.max(r.y + 80, Math.min(r.y + r.h - 80, l.y + l.h / 2));
      p = [l.x + l.w, y1]; q = [r.x, y2];
      const m = (p[0] + q[0]) / 2; c1 = [m, p[1]]; c2 = [m, q[1]];
    } else {
      const [t, u] = a.y < b.y ? [a, b] : [b, a];
      const cx = t.x + Math.min(t.w, u.w) / 2;
      p = [cx, t.y + t.h]; q = [cx, u.y];
      const m = (p[1] + q[1]) / 2; c1 = [p[0], m]; c2 = [q[0], m];
    }
    return { from, to, words, d: `M${p} C${c1} ${c2} ${q}`, p, q, mx: (p[0] + q[0]) / 2, my: (p[1] + q[1]) / 2 };
  });
}

export function mountWorld(root, model, ctx, tabs) {
  const { regions, W, H } = layout(model);
  const byId = Object.fromEntries(regions.map(r => [r.area.id, r]));
  const links = paths(regions);
  const stage = document.createElement('div');
  stage.className = 'map-space';
  stage.innerHTML = `<div class="map-viewport" role="region" aria-label="Map of the design language. Arrow keys move, plus and minus zoom, 0 fits, square brackets change area.">
<div class="map-world" style="width:${W}px;height:${H}px">
<svg class="map-paths" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${links.map(l => `<path d="${l.d}"/><circle cx="${l.p[0]}" cy="${l.p[1]}" r="9"/><circle cx="${l.q[0]}" cy="${l.q[1]}" r="9"/>`).join('')}</svg>
${links.map(l => `<span class="map-path-label" style="left:${l.mx}px;top:${l.my}px" aria-hidden="true">${esc(l.words)}</span>`).join('')}
${regions.map(r => `<section class="map-region${r.area.id === 'start' ? ' is-start' : ''}" data-area="${r.area.id}" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px" aria-label="${esc(r.area.title)}">
<header class="map-region-head"><h2><a href="#/map/${r.area.id}" draggable="false">${esc(r.area.title)}${icon('next', 24)}</a></h2><p>${esc(r.area.short)}</p></header>
${r.groups.map(g => `<h3 class="map-group${g.head ? ' map-group--head' : ''}${g.sub ? ' map-group--sub' : ''}" style="left:${g.x}px;top:${g.y}px;width:${g.w}px">${esc(g.title)}</h3>${g.tiles.map(c => tileHTML(c.t, `left:${c.x}px;top:${c.y}px;width:${TW}px;height:${TH}px`)).join('')}`).join('')}
<div class="map-far"><a class="map-far-title" href="#/map/${r.area.id}" draggable="false"><span>${esc(r.area.title)}</span><small>${r.groups.reduce((s, g) => s + g.tiles.length, 0)} topics</small></a>
<div class="map-far-art" aria-hidden="true" inert></div>
<div class="map-far-groups">${r.groups.map(g => g.tiles.map(c => `<a href="${esc(c.t.href)}" draggable="false">${esc(c.t.title)}</a>`).join('')).join('')}</div></div>
</section>`).join('')}
</div></div>
<div class="map-signs">${['up', 'down', 'left', 'right'].map(d => `<button class="map-float map-sign map-sign--${d}" data-dir="${d}" hidden></button>`).join('')}</div>
<div class="map-float map-zoom" role="group" aria-label="Zoom and move between areas">
<button class="tk-button tk-button--ghost tk-button--icon" data-step="-1" aria-label="Previous area" data-tip="Previous area" data-kbd="[">${icon('back')}</button>
<button class="tk-button tk-button--ghost tk-button--icon" data-step="1" aria-label="Next area" data-tip="Next area" data-kbd="]">${icon('next')}</button>
<button class="tk-button tk-button--ghost tk-button--icon" data-zoom="out" aria-label="Zoom out" data-tip="Zoom out" data-kbd="-">${icon('minus')}</button>
<button class="tk-button tk-button--ghost tk-button--icon" data-zoom="in" aria-label="Zoom in" data-tip="Zoom in" data-kbd="+">${icon('plus')}</button>
<button class="tk-button tk-button--ghost tk-button--icon" data-zoom="fit" aria-label="Fit the whole map" data-tip="Fit the whole map" data-kbd="0">${icon('fit')}</button></div>
<div class="map-float map-mini" aria-hidden="true"><div class="map-mini-world">${regions.map(r => `<span class="map-mini-region" data-area="${r.area.id}" style="left:${r.x / W * 100}%;top:${r.y / H * 100}%;width:${r.w / W * 100}%;height:${r.h / H * 100}%"></span>`).join('')}<span class="map-mini-view"></span></div></div>
<p class="map-float map-hint" hidden>Pick an area or a topic. Drag any direction, scroll or pinch to zoom.</p>`;
  root.append(stage);

  const vp = stage.querySelector('.map-viewport'), world = stage.querySelector('.map-world');
  const mini = stage.querySelector('.map-mini-world'), miniView = stage.querySelector('.map-mini-view');
  const hint = stage.querySelector('.map-hint');
  mini.style.aspectRatio = `${W} / ${H}`;

  // Tiles with their world position, for lazy previews and focus.
  const tiles = [];
  const tileEls = world.querySelectorAll('.map-tile');
  let i = 0;
  for (const r of regions) for (const g of r.groups) for (const c of g.tiles) tiles.push({ el: tileEls[i++], t: c.t, x: r.x + c.x, y: r.y + c.y, region: r });
  const pending = new Set(tiles);

  const size = () => ({ w: vp.clientWidth, h: vp.clientHeight });
  const bounds = { x: 0, y: 0, w: W, h: H };
  // Room is left under the map for the zoom keys and the hint.
  const foot = () => (size().w < 640 ? 72 : 60);
  const fitZoom = () => { const { w, h } = size(); return Math.min(1, (w - 32) / W, (h - 16 - foot()) / H); };
  /** panzoom keeps 400px of content on screen; widen its bounds so that suits small screens and low zoom. */
  function loosen(z) {
    const { w, h } = size(), keep = Math.min(w, h) * 0.3, e = Math.max(0, 400 - keep) / z;
    Object.assign(bounds, { x: -e, y: -e, w: W + e * 2, h: H + e * 2 });
  }

  let hoverT = 0, hoverEl = null, armed = true, restAt = null;
  let level = '', step = null, current = '', tab = null, atFit = false, saveTimer = 0, drawTimer = 0, pz = null, dims = size();
  const centre = v => ({ x: (dims.w / 2 - v.x) / v.z, y: (dims.h / 2 - v.y) / v.z });

  function areaAt(c) {
    let best = null, d = Infinity;
    for (const r of regions) {
      const dist = Math.hypot(Math.max(r.x - c.x, 0, c.x - r.x - r.w), Math.max(r.y - c.y, 0, c.y - r.y - r.h));
      if (dist < d) { d = dist; best = r; }
    }
    return best;
  }
  function renderVisible() {
    if (!pz || level !== 'near') return;
    const v = pz.view, { w, h } = size(), m = 300;
    for (const c of pending) {
      const sx = c.x * v.z + v.x, sy = c.y * v.z + v.y;
      if (sx < w + m && sy < h + m && sx + TW * v.z > -m && sy + TH * v.z > -m) { pending.delete(c); renderPreview(c.el, c.t); }
    }
  }
  const signs = {};
  stage.querySelectorAll('.map-sign').forEach(b => { signs[b.dataset.dir] = b; });
  /** Edge signs: the nearest area lying wholly beyond each edge. */
  function drawSigns(v) {
    const { w, h } = dims, c = centre(v);
    const view = { l: -v.x / v.z, t: -v.y / v.z, r: (w - v.x) / v.z, b: (h - v.y) / v.z };
    const taken = new Set();
    for (const [dir, b] of Object.entries(signs)) {
      let best = null, score = Infinity;
      for (const r of regions) {
        const dx = r.x + r.w / 2 - c.x, dy = r.y + r.h / 2 - c.y;
        const off = { up: r.y + r.h < view.t + 80 / v.z, down: r.y > view.b - 80 / v.z, left: r.x + r.w < view.l + 80 / v.z, right: r.x > view.r - 80 / v.z }[dir];
        const along = { up: -dy, down: dy, left: -dx, right: dx }[dir], across = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
        if (!off || along <= 0 || taken.has(r)) continue;
        const s = along + across * 2;
        if (s < score) { score = s; best = r; }
      }
      b.hidden = !best;
      if (best && b.dataset.area !== best.area.id) {
        b.dataset.area = best.area.id;
        const arrow = `<span class="map-arrow map-arrow--${dir}">${icon('next', 16)}</span>`;
        b.innerHTML = dir === 'right' ? `<span>${esc(best.area.tab)}</span>${arrow}` : `${arrow}<span>${esc(best.area.tab)}</span>`;
        b.setAttribute('aria-label', `Move ${dir} to ${best.area.title}`);
      }
      if (best) taken.add(best);
    }
  }

  const fars = [...stage.querySelectorAll('.map-far')];
  let fitted = '';
  /** Refit the pictures only when the card's text size changes, not on every pan. */
  function fitCards(force) {
    if (level !== 'far') return;
    const key = [step, world.style.getPropertyValue('--t'), stage.dataset.tiny, stage.dataset.cramped].join();
    if (!force && key === fitted) return;
    fitted = key;
    fars.forEach(fitCard);
  }
  Promise.all(regions.map((r, i) => mountArt(fars[i].querySelector('.map-far-art'), r.area.id)))
    .then(() => document.fonts?.ready).then(() => { if (pz) fitCards(true); });

  function onChange(v) {
    if (!pz) return;
    // The whole-territory view is the picture view on every screen, including 4K where it fits at a high zoom.
    const overview = v.z <= fitZoom() + 0.005 && dims.w >= 640;
    const next = overview || v.z < MID ? 'far' : v.z >= NEAR ? 'near' : 'mid';
    if (next !== level) { level = next; stage.dataset.level = level; }
    // Counter-scale for labels, stepped so a zoom does not restyle the world every frame.
    const s = Math.round(Math.log2(v.z) * 6) / 6;
    if (s !== step) { step = s; world.style.setProperty('--k', (1 / 2 ** s).toFixed(3)); }
    stage.dataset.tiny = v.z < 0.12;
    stage.dataset.cramped = v.z < 0.19;
    loosen(v.z);
    // Roomier screens get larger words on the overview cards.
    world.style.setProperty('--t', Math.min(1.7, Math.max(1, dims.w / (dims.w > 2400 ? 2100 : 1300))).toFixed(2));
    fitCards();
    if (vp.clientWidth === dims.w && vp.clientHeight === dims.h) atFit = isFit(v);
    const c = centre(v), area = areaAt(c);
    if (area.area.id !== current) {
      current = area.area.id;
      stage.dataset.current = current;
      stage.querySelectorAll('.map-mini-region').forEach(n => n.classList.toggle('is-current', n.dataset.area === current));
    }
    const { w, h } = dims;
    // The minimap has nothing to say while the whole map is on screen.
    const all = v.x >= -1 && v.y >= -1 && v.x + W * v.z <= w + 1 && v.y + H * v.z <= h + 1;
    stage.classList.toggle('shows-all', all);
    const on = all ? '' : current;
    if (on !== tab) { tab = on; tabs.setCurrent(on); }
    miniView.style.cssText = `left:${-v.x / v.z / W * 100}%;top:${-v.y / v.z / H * 100}%;width:${w / v.z / W * 100}%;height:${h / v.z / H * 100}%`;
    drawSigns(v);
    ctx.status(`${Math.round(v.z * 100)}% · x ${Math.round(c.x)} y ${Math.round(c.y)} · ${all ? 'Whole map' : area.area.title}`);
    clearTimeout(drawTimer); drawTimer = setTimeout(renderVisible, 60);
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 200);
  }
  const isFit = v => Math.abs(v.z - fitZoom()) < 0.005;
  function save() { if (!pz || !dims.w) return; const v = pz.view; pref.set('map.view2', { ...centre(v), z: v.z, fit: isFit(v) }); }

  const centreOn = (x, y, z, animate) => pz.set({ z, x: size().w / 2 - x * z, y: size().h / 2 - y * z }, animate);
  /** Land on an area at a readable zoom: centred when it fits, otherwise from its top-left corner. */
  function viewOf(r, z) {
    const { w, h } = size(), top = w < 640 ? 64 : 56;
    z ??= Math.max(0.56, Math.min(0.9, (w - 80) / r.w, (h - 112) / r.ch));
    return {
      z,
      x: r.w * z <= w - 24 ? (w - r.w * z) / 2 - r.x * z : 16 - r.x * z,
      y: r.ch * z <= h - top - 24 ? (h - r.ch * z) / 2 - r.y * z : top - r.y * z
    };
  }
  // Zoom out over the ground between and land on the area, so you see where you are going.
  const flyTo = (id, animate = true) => { const r = byId[id]; if (r) { dismiss(); cancelHover(); if (animate) pz.swoop(viewOf(r)); else pz.set(viewOf(r)); } };
  const fitAll = animate => {
    const { w, h } = size(), z = fitZoom();
    loosen(z); pz.set({ z, x: (w - W * z) / 2, y: 16 + (h - 16 - foot() - H * z) / 2 }, animate);
  };

  function cancelHover() { clearTimeout(hoverT); hoverT = 0; }
  function dismiss() { if (!hint.hidden) { hint.hidden = true; pref.set('map.hinted', true); } }
  let flying = null, flyT = 0;
  const stepArea = d => {
    const n = model.areas.length, at = model.byId[flying || current]?.index ?? 0;
    flying = model.areas[(at + d + n) % n].id;
    clearTimeout(flyT); flyT = setTimeout(() => { flying = null; }, 1700);
    flyTo(flying);
  };
  // Registered before panzoom so that 0 fits the real map, not panzoom's widened bounds.
  const onKey = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return;
    if (e.key === '0') { e.preventDefault(); e.stopImmediatePropagation(); dismiss(); fitAll(true); }
    else if (e.key === '[' || e.key === ']') { e.preventDefault(); stepArea(e.key === ']' ? 1 : -1); }
    else if (e.key.startsWith('Arrow') || e.key === '+' || e.key === '-') dismiss();
  };
  document.addEventListener('keydown', onKey);
  loosen(0.6);
  pz = panzoom(vp, world, { bounds, min: 0.05, max: 1.6, onChange });

  // First view: an asked-for area, else where you were, else the whole map if previews read, else Start here.
  const asked = pref.get('map.fly', null), saved = pref.get('map.view2', null);
  if (asked && byId[asked]) { pref.set('map.fly', null); pz.set(viewOf(byId[asked])); }
  else if (saved && saved.z > 0 && !saved.fit) centreOn(saved.x, saved.y, saved.z);
  else if (saved?.fit || fitZoom() >= READABLE) fitAll(false);
  else {
    const r = byId.start || regions[0], { w } = size();
    pz.set(viewOf(r, Math.max(0.56, Math.min(0.68, (w - 80) / r.w))));
  }

  if (!pref.get('map.hinted', false)) hint.hidden = false;
  const hintTimer = setTimeout(() => { hint.hidden = true; }, 9000);
  vp.addEventListener('pointerdown', dismiss);
  vp.addEventListener('wheel', dismiss, { passive: true });

  // Far out, a click on an area flies into it instead of opening its page.
  vp.addEventListener('click', e => {
    if (e.defaultPrevented || level !== 'far' || e.metaKey || e.ctrlKey) return;
    const r = e.target.closest('.map-region');
    // A topic name opens its page; anywhere else on the card zooms into the area.
    if (!r || e.target.closest('.map-far-groups a')) return;
    e.preventDefault(); flyTo(r.dataset.area); vp.focus({ preventScroll: true });
    // Keyboard: once it has arrived, carry on tabbing from that area, not from the first one.
    if (e.detail === 0) setTimeout(() => r.querySelector('.map-region-head a')?.focus({ preventScroll: true }), reducedMotion() ? 50 : 380);
  }, true);
  // The browser scrolls a clipped box to reveal focus; undo that and move the map instead.
  const unscroll = () => { vp.scrollLeft = 0; vp.scrollTop = 0; };
  vp.addEventListener('scroll', unscroll);
  vp.addEventListener('focusin', e => {
    unscroll();
    if (e.target === vp || !e.target.matches(':focus-visible')) return;
    const box = e.target.closest('.map-tile, .map-region-head');
    if (!box) return;
    const a = box.getBoundingClientRect(), b = vp.getBoundingClientRect();
    const inside = a.left >= b.left + 8 && a.top >= b.top + 8 && a.right <= b.right - 8 && a.bottom <= b.bottom - 8;
    if (inside && level === 'near') return;
    const v = pz.view, z = Math.max(v.z, 0.6);
    centreOn((a.left + a.width / 2 - b.left - v.x) / v.z, (a.top + a.height / 2 - b.top - v.y) / v.z, z, !reducedMotion());
  });

  stage.querySelector('.map-zoom').addEventListener('click', e => {
    const st = e.target.closest('[data-step]');
    if (st) return stepArea(+st.dataset.step);
    const b = e.target.closest('[data-zoom]');
    if (!b) return;
    dismiss(); flying = null;
    if (b.dataset.zoom === 'fit') fitAll(true); else pz.zoomBy(b.dataset.zoom === 'in' ? 1.3 : 1 / 1.3);
  });
  stage.querySelector('.map-signs').addEventListener('click', e => { const b = e.target.closest('.map-sign'); if (b) flyTo(b.dataset.area); });

  // Rest the pointer on a tile (or, far out, an area) for 1.5 seconds and the map eases in a little.
  const HOVER_MS = 1500;
  function hoverZoom() {
    hoverT = 0;
    if (!hoverEl || !hoverEl.isConnected || reducedMotion()) return;
    const v = pz.view, a = hoverEl.getBoundingClientRect(), b = vp.getBoundingClientRect();
    const nz = Math.min(1.6, v.z * (level === 'far' ? 1.2 : 1.25));
    if (nz - v.z < 0.01) return;
    const k = nz / v.z, cx = a.left + a.width / 2 - b.left, cy = a.top + a.height / 2 - b.top;
    // Grow about the thing under the pointer, then wait for the pointer to move before doing it again.
    pz.set({ z: nz, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k }, true);
    armed = false;
  }
  vp.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const el = e.target.closest(level === 'far' ? '.map-region' : '.map-tile');
    if (el === hoverEl) return;
    cancelHover(); hoverEl = el;
    restAt = { x: e.clientX, y: e.clientY };
    if (el && armed) hoverT = setTimeout(hoverZoom, HOVER_MS);
  });
  vp.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!armed && Math.hypot(e.clientX - restAt.x, e.clientY - restAt.y) > 10) { armed = true; if (hoverEl && !hoverT) hoverT = setTimeout(hoverZoom, HOVER_MS); }
    else if (armed && hoverT && Math.hypot(e.clientX - restAt.x, e.clientY - restAt.y) > 40) { cancelHover(); restAt = { x: e.clientX, y: e.clientY }; hoverT = setTimeout(hoverZoom, HOVER_MS); }
  });
  vp.addEventListener('pointerleave', () => { cancelHover(); hoverEl = null; });
  vp.addEventListener('pointerdown', cancelHover);
  vp.addEventListener('wheel', cancelHover, { passive: true });

  const miniEl = stage.querySelector('.map-mini');
  const jump = e => {
    const r = mini.getBoundingClientRect(), clamp = v => Math.max(0, Math.min(1, v));
    centreOn(clamp((e.clientX - r.left) / r.width) * W, clamp((e.clientY - r.top) / r.height) * H, pz.view.z);
  };
  miniEl.addEventListener('pointerdown', e => { e.preventDefault(); dismiss(); miniEl.setPointerCapture(e.pointerId); jump(e); });
  miniEl.addEventListener('pointermove', e => { if (miniEl.hasPointerCapture(e.pointerId)) jump(e); });

  const ro = new ResizeObserver(() => {
    const now = size();
    if (!now.w || (now.w === dims.w && now.h === dims.h)) return;
    const v = pz.view, c = centre(v);
    dims = now;
    // An overview stays an overview when the space changes (side panel, Both, window).
    if (atFit) fitAll(false); else centreOn(c.x, c.y, v.z);
  });
  ro.observe(vp);
  tabs.onPick(flyTo);

  return () => {
    save();
    clearTimeout(saveTimer); clearTimeout(drawTimer); clearTimeout(hintTimer); clearTimeout(hoverT); clearTimeout(flyT); clearTimeout(flyT);
    ro.disconnect();
    document.removeEventListener('keydown', onKey);
    pz.destroy();
    pz = null;
  };
}
