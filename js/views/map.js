/** Home: #/map is the pan and zoom map of the whole language; #/map/<area> is one area's gallery. */
import { esc, reducedMotion } from '../ui.js';
import { go } from '../router.js';
import { loadMap } from '../store.js';
import { loadModel } from '../map-data.js';
import { mountWorld } from '../map-world.js';
import { mountArea } from '../map-area.js';

/** Area navigator. On the map a tab flies there; on an area page it opens that area. */
function areaNav(root, model, area) {
  const nav = document.createElement('nav');
  nav.className = 'map-tabs';
  nav.setAttribute('aria-label', 'Areas');
  nav.innerHTML = `<a class="map-tab${area ? '' : ' is-home'}" href="#/map" data-id="">Whole map</a><span class="map-tabs-rule" aria-hidden="true"></span>`
    + model.areas.map(a => area
      ? `<a class="map-tab" href="#/map/${a.id}" data-id="${a.id}">${esc(a.tab)}</a>`
      : `<button class="map-tab" data-id="${a.id}">${esc(a.tab)}</button>`).join('');
  root.append(nav);
  let pick = null;
  nav.addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (!b || !pick) return;
    e.preventDefault();
    pick(b.dataset.id);
  });
  const setCurrent = id => {
    nav.querySelectorAll('[data-id]').forEach(n => {
      const on = n.dataset.id === id;
      n.classList.toggle('is-active', on);
      if (on) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current');
    });
    const n = nav.querySelector('.is-active');
    if (n) nav.scrollTo({ left: n.offsetLeft - (nav.clientWidth - n.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  return { el: nav, setCurrent, onPick: fn => { pick = id => id ? fn(id) : null; } };
}

export default {
  async mount(el, route, ctx) {
    let gone = false, cleanup = null;
    const model = await loadModel();
    if (!el.isConnected) return () => {};
    const area = model.byId[route.parts[0]] || null;
    const root = document.createElement('div');
    root.className = `map-root ${area ? 'is-area' : 'is-world'}`;
    el.append(root);
    const tabs = areaNav(root, model, area);
    if (area) {
      cleanup = mountArea(root, model, area, ctx);
      tabs.setCurrent(area.id);
    } else {
      // "Whole map" on the map itself zooms right out.
      tabs.el.querySelector('[data-id=""]').addEventListener('click', e => {
        e.preventDefault();
        root.querySelector('[data-zoom="fit"]')?.click();
      });
      cleanup = mountWorld(root, model, ctx, tabs);
    }
    const onKey = e => {
      if (!area || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return;
      if (e.key !== '[' && e.key !== ']') return;
      e.preventDefault();
      const n = model.areas.length;
      go(`#/map/${model.areas[(area.index + (e.key === ']' ? 1 : n - 1)) % n].id}`);
    };
    document.addEventListener('keydown', onKey);
    return () => { if (gone) return; gone = true; document.removeEventListener('keydown', onKey); cleanup?.(); };
  },
  async crumbs(route) {
    const a = route.parts[0] && (await loadMap()).areas.find(x => x.id === route.parts[0]);
    return a ? [{ title: 'Map', href: '#/map' }, { title: a.title }] : [{ title: 'Map' }];
  }
};
