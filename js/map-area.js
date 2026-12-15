/** #/map/<area>: a scrolling gallery of one area with large live previews and ways to its neighbours. */
import { esc, reducedMotion } from './ui.js';
import { icon } from './icons.js';
import { pref } from './store.js';
import { backBar, wireBack } from './nav.js';
import { COLUMNS, tileHTML, renderPreview, fitPreview } from './map-data.js';

/** Neighbours by map position: up and down within a column, left and right across columns. */
export function neighbours(id) {
  const c = COLUMNS.findIndex(col => col.areas.includes(id));
  if (c < 0) return {};
  const list = COLUMNS[c].areas, r = list.indexOf(id), pos = r / Math.max(1, list.length - 1);
  const side = d => { const col = COLUMNS[c + d]?.areas; return col && col[Math.round(pos * (col.length - 1))]; };
  return { up: list[r - 1], down: list[r + 1], left: side(-1), right: side(1) };
}

export function mountArea(root, model, area, ctx) {
  const body = document.createElement('div');
  body.className = 'map-area';
  const n = model.areas.length, prev = model.areas[(area.index + n - 1) % n], next = model.areas[(area.index + 1) % n];
  const tiles = new Map(area.groups.flatMap(g => g.tiles.map(t => [t.slug, t])));
  const near = neighbours(area.id);
  const way = (dir, label) => {
    const a = model.byId[near[dir]];
    return a ? `<a class="map-way map-way--${dir}" href="#/map/${a.id}"><span class="map-way-dir">${label}</span><span class="map-way-title">${esc(a.title)}</span><span class="map-way-short">${esc(a.short)}</span></a>` : '';
  };
  const devices = [['mobile', 'Phone'], ['web', 'Web'], ['desktop', 'Desktop'], ['ultrawide', 'Ultrawide'], ['4k', '4K']];
  const lab = {
    layouts: `<div class="map-lab"><span>See the live app on each screen:</span><a class="tk-button tk-button--primary" href="#/layouts">Open the layout lab</a>${devices.map(([id, l]) => `<a class="tk-button tk-button--secondary" href="#/layouts/${id}">${l}</a>`).join('')}</div>`,
    boards: `<div class="map-lab"><span>See all the boards on one canvas:</span><a class="tk-button tk-button--primary" href="#/landscape">Open the canvas</a></div>`
  }[area.id] || '';
  body.innerHTML = `<div class="map-area-inner">
${backBar('#/map')}
<header class="map-area-head">
  <p class="hb-kicker">Area ${area.index + 1} of ${n}</p>
  <h1 class="hb-h1">${esc(area.title)}</h1>
  <p class="hb-lead">${esc(area.intro)}</p>
  <div class="map-area-actions"><a class="tk-button tk-button--secondary" href="#/map" data-show-on-map>${icon('map', 18)}Show on map</a>
  <nav class="map-jump" aria-label="Groups">${area.groups.map((g, i) => `<button class="tk-button tk-button--ghost" data-group="${i}">${esc(g.title)} <span class="map-count">${g.tiles.length}</span></button>`).join('')}</nav></div>
</header>
${lab}
${area.groups.map((g, i) => `<section class="map-gallery-group" data-g="${i}" aria-label="${esc(g.title)}"><h2 class="hb-h2">${esc(g.title)}</h2>${g.subs ? g.subs.map(u => `<h3 class="map-subhead">${esc(u.title)} <span class="map-count">${u.tiles.length}</span></h3><div class="map-gallery">${u.tiles.map(t => tileHTML(t)).join('')}</div>`).join('') : `<div class="map-gallery">${g.tiles.map(t => tileHTML(t)).join('')}</div>`}</section>`).join('')}
<nav class="map-ways" aria-label="Neighbouring areas"><h2 class="hb-h2">Keep exploring</h2>
<div class="map-compass">${way('up', 'Up')}${way('left', 'Left')}${way('right', 'Right')}${way('down', 'Down')}<div class="map-compass-here"><span class="map-way-dir">You are here</span><span class="map-way-title">${esc(area.title)}</span><span class="map-way-short">${esc(area.short)}</span></div></div>
<div class="map-pager"><a class="tk-button tk-button--ghost" href="#/map/${prev.id}">${icon('back', 18)}${esc(prev.title)}<span class="tk-kbd">[</span></a><a class="tk-button tk-button--ghost" href="#/map/${next.id}">${esc(next.title)}${icon('next', 18)}<span class="tk-kbd">]</span></a></div>
</nav></div>`;
  root.append(body);
  wireBack(body);

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    renderPreview(e.target, tiles.get(e.target.dataset.slug));
  }), { root: body, rootMargin: '400px' });
  body.querySelectorAll('.map-tile').forEach(el => io.observe(el));

  let width = 0;
  const ro = new ResizeObserver(() => {
    if (body.clientWidth === width) return;
    width = body.clientWidth;
    body.querySelectorAll('.map-prev[data-done]').forEach(fitPreview);
  });
  ro.observe(body);

  body.addEventListener('click', e => {
    const jump = e.target.closest('[data-group]');
    if (jump) body.querySelector(`[data-g="${jump.dataset.group}"]`).scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    if (e.target.closest('[data-show-on-map]')) pref.set('map.fly', area.id);
  });
  // Coming Back from a topic lands where you left off.
  const key = 'map.scroll.' + area.id;
  try { body.scrollTop = +sessionStorage.getItem(key) || 0; } catch { /* storage blocked */ }
  const remember = () => { try { sessionStorage.setItem(key, body.scrollTop); } catch { /* storage blocked */ } };
  body.addEventListener('scroll', remember, { passive: true });
  ctx.status(`${area.title} · ${tiles.size} topics`);
  return () => { io.disconnect(); ro.disconnect(); };
}
