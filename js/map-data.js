/** Map view data: area order, map placement, relationships, and tiles with their live previews. */
import { loadTopics, loadMap, loadJSON, loadText } from './store.js';
import { esc } from './ui.js';

/** Where each area sits: three columns, Start here in the middle so every direction leads somewhere. */
export const COLUMNS = [
  { cols: 7, areas: ['foundations', 'boards'] },
  { cols: 5, areas: ['buttons', 'start', 'layouts'] },
  { cols: 5, areas: ['content', 'regions', 'floating'] }
];
/** Paths drawn between neighbouring areas: [from, to, words]. */
export const LINKS = [
  ['start', 'foundations', 'Made from'], ['start', 'buttons', 'Pressed with'],
  ['start', 'regions', 'Built into'], ['start', 'layouts', 'Laid out on'],
  ['foundations', 'buttons', 'Colours the keys'], ['buttons', 'content', 'Acts on'],
  ['content', 'regions', 'Sits inside'], ['regions', 'floating', 'Floats above'],
  ['layouts', 'boards', 'Shown on'], ['foundations', 'boards', 'Drawn as']
];
export const AREA_INFO = {
  start: { tab: 'Start here', intro: 'Read this area first. It says what Toolkit is, the rules every screen follows and how it came to look this way.' },
  foundations: { tab: 'Foundations', intro: 'The raw materials: colour, depth, light, type and space. Everything else is made from these.' },
  buttons: { tab: 'Buttons', intro: 'Anything you can press sits on a Keycap edge. Pick the button by what it does, then check its states.' },
  content: { tab: 'Content', intro: 'Inputs, containers and status: the things that sit on the Floor and hold your work.' },
  regions: { tab: 'App regions', intro: 'Every app shares one App shell. Learn each region by its name and use that name everywhere.' },
  floating: { tab: 'Floating', intro: 'Menus, hover layers and notices. One at a time, each with its own home edge.' },
  layouts: { tab: 'Layouts', intro: 'The same language from a phone to 4K. Wider screens add columns, never bigger controls.' },
  boards: { tab: 'Boards', intro: 'The Canvas boards show the language whole, and they win every style decision.' }
};

export async function loadModel() {
  const [map, topics, canvas] = await Promise.all([
    loadMap(), loadTopics().catch(() => ({})), loadJSON('data/canvas.json').catch(() => ({ boards: {} }))
  ]);
  const areas = map.areas.map((a, i) => ({
    ...a, index: i, tab: AREA_INFO[a.id]?.tab || a.title, intro: AREA_INFO[a.id]?.intro || a.short,
    groups: a.groups.map(g => {
      const tiles = g.topics.map(slug => tileModel(slug, topics, canvas)), by = new Map(tiles.map(t => [t.slug, t]));
      // Third level: a big group may be split into named sets. `tiles` stays the whole group.
      return { title: g.title, tiles, subs: g.sub?.map(u => ({ title: u.title, tiles: u.topics.map(x => by.get(x)).filter(Boolean) })) || null };
    })
  }));
  return { areas, byId: Object.fromEntries(areas.map(a => [a.id, a])) };
}

function tileModel(slug, topics, canvas) {
  const t = topics[slug];
  const board = slug.startsWith('board-') ? slug.slice(6) : null;
  const meta = board && canvas.boards?.[`${board}.dc.html`];
  const words = slug.replace(/^(type|layout)-/, m => m === 'type-' ? 'type ' : 'layout ').replace(/-/g, ' ');
  return {
    slug,
    title: t?.title || meta?.title || words[0].toUpperCase() + words.slice(1),
    short: t?.short || (meta ? `Canvas board, ${meta.w} × ${meta.h}.` : 'Not written yet.'),
    href: !t && board ? `#/landscape/board/${board}` : `#/topic/${slug}`,
    mock: t?.mock?.html ? t.mock : null,
    board: !t?.mock?.html && meta ? { id: board, w: meta.w, h: meta.h } : null,
    missing: !t && !board
  };
}

export function tileHTML(t, style = '') {
  return `<article class="map-tile${t.missing ? ' is-missing' : ''}" data-slug="${esc(t.slug)}"${style ? ` style="${style}"` : ''}>
<div class="map-prev${t.mock || t.board ? '' : ' is-empty'}" aria-hidden="true" inert></div>
<a class="map-tile-link" href="${esc(t.href)}" draggable="false"><span class="map-tile-title">${esc(t.title)}</span><span class="map-tile-short">${esc(t.short)}</span></a></article>`;
}

/** Put the live, inert, scaled preview into a tile. Safe to call twice. */
export async function renderPreview(tileEl, t) {
  const box = tileEl.querySelector('.map-prev');
  if (box.dataset.done || (!t.mock && !t.board)) return;
  box.dataset.done = '1';
  const stage = document.createElement('div');
  try {
    if (t.mock) {
      const bg = { void: 'sunken', deck: 'chrome', floor: 'base', lift: 'raised' }[t.mock.bg] || 'base';
      box.style.background = `var(--surface-${bg})`;
      stage.className = 'map-stage';
      stage.innerHTML = t.mock.html;
    } else {
      const doc = new DOMParser().parseFromString(await loadText(`boards/${t.board.id}.html`), 'text/html');
      doc.querySelectorAll('script,link,style').forEach(n => n.remove());
      stage.className = 'map-stage map-stage--board';
      stage.innerHTML = doc.body.innerHTML;
    }
  } catch { delete box.dataset.done; return; }
  stage.querySelectorAll('[id]').forEach(n => { if (!n.closest('svg')) n.removeAttribute('id'); });
  stage.querySelectorAll('[autofocus]').forEach(n => n.removeAttribute('autofocus'));
  box.replaceChildren(stage);
  fitPreview(box);
  document.fonts?.ready.then(() => fitPreview(box));
}
export function fitPreview(box) {
  const stage = box.firstElementChild;
  if (!stage || !box.clientWidth) return;
  const board = stage.classList.contains('map-stage--board');
  const el = board ? stage.firstElementChild : stage;
  if (!el) return;
  const w = el.offsetWidth || 1, h = el.offsetHeight || 1, bw = box.clientWidth, bh = box.clientHeight;
  // Tall mocks are cropped from the top rather than shrunk into an unreadable sliver.
  const floor = 0.8 * Math.min(1, bw / 320);
  const s = board ? bw / w : Math.min(1.25, bw / w, Math.max(bh / h, floor));
  const x = (bw - w * s) / 2, y = board ? 0 : Math.max(0, (bh - h * s) / 2);
  stage.style.transform = `translate(${x}px,${y}px) scale(${s})`;
}
