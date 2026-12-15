/** Shell: routing, side panel tree, Explore / Both / Reference faces, theme, shortcuts. */
import { parse, go } from './router.js';
import { loadTopics, loadMap, loadJSON, pref } from './store.js';
import { initTooltips, toggleTray, esc } from './ui.js';
import { icon } from './icons.js';
import mapView from './views/map.js';
import landscape from './views/landscape.js';
import topic from './views/topic.js';
import reference, { renderSection, sectionHref, topicForRoute, tocTree } from './views/reference.js';
import layouts from './views/layouts.js';
import learn from './views/learn.js';
import agents from './views/agents.js';
import { track, direction } from './nav.js';
import search, { openSearch } from './views/search.js';

const views = { map: mapView, landscape, topic, bible: reference, layouts, learn, agents, search };
const RAIL = [['map', 'Map'], ['landscape', 'Boards'], ['layouts', 'Screen layouts'], ['bible', 'Reference'], ['learn', 'Learn the words'], ['agents', 'For agents']];
const RAIL_ICON = { map: 'map', landscape: 'boards', layouts: 'devices', bible: 'book', learn: 'learn', agents: 'agents' };
// The phone Tab bar holds at most four items (spec 2.9): these three plus More.
const TABS = { map: 'Map', layouts: 'Layouts', bible: 'Reference' };
/** The reference section that explains what is on screen. */
const AREA_SECTION = { start: '2.1', foundations: '2.3', buttons: '2.7', content: '3.4', regions: '3.2', floating: '2.10', layouts: '2.9', boards: '4.1' };
const VIEW_SECTION = { layouts: '2.9', landscape: '4.1', learn: '3.0', agents: '0.1' };
const narrow = () => matchMedia('(max-width:900px)').matches;

const $ = id => document.getElementById(id);
const app = $('app'), main = $('main'), side = $('side'), tree = $('tree'), refpane = $('refpane');
let cleanup = null, route = null, token = 0, lastExplore = '#/map';
let both = pref.get('both', false);
let jumpedTo = null; // the reference route reached from the current explore view, so Explore returns there

function setTheme(t) {
  document.documentElement.dataset.theme = t; pref.set('theme', t);
  $('theme-btn').innerHTML = icon(t === 'dark' ? 'sun' : 'moon');
  $('status-theme').textContent = t === 'dark' ? 'Night' : 'Day';
}
const toggleTheme = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

async function sectionFor() {
  if (route.name === 'topic') return (await loadTopics())[route.parts[0]]?.bible || null;
  // On the map, an open area or the area you have zoomed into.
  if (route.name === 'map') return AREA_SECTION[route.parts[0] || main.querySelector('.map-space[data-level="near"]')?.dataset.current] || null;
  return VIEW_SECTION[route.name] || null;
}
async function face(name) {
  if (name === 'both') { both = !both || route.name === 'bible'; if (route.name === 'bible') go(lastExplore); else drawFaces(); }
  else {
    both = false;
    if (name === 'reference' && route.name !== 'bible') {
      const num = await sectionFor();
      const to = num ? await sectionHref(num) : '#/bible';
      jumpedTo = to; go(to);
    } else if (name === 'explore' && route.name === 'bible') {
      // Several topics share a section, so only look one up if the reader moved since switching.
      const slug = location.hash === jumpedTo ? null : await topicForRoute(route);
      go(slug ? `#/topic/${slug}` : lastExplore);
    } else drawFaces();
  }
  pref.set('both', both);
  if (narrow()) app.classList.add('side-closed');
}
async function drawFaces() {
  const isRef = route.name === 'bible';
  const current = isRef ? 'reference' : both ? 'both' : 'explore';
  side.querySelectorAll('[data-face]').forEach(b => b.setAttribute('aria-pressed', b.dataset.face === current));
  const showPane = both && !isRef;
  refpane.hidden = !showPane;
  app.classList.toggle('is-both', showPane);
  if (showPane) {
    const my = token;
    const num = await sectionFor();
    if (my !== token) return;
    await renderSection($('refbody'), num);
  }
}

async function drawTree() {
  const q = $('side-filter').value.trim().toLowerCase();
  const isRef = route.name === 'bible';
  let groups;
  if (isRef) groups = await tocTree();
  else {
    const [m, topics] = await Promise.all([loadMap(), loadTopics()]);
    const extra = { layouts: { title: 'Screen layout lab', href: '#/layouts', level: 1 }, boards: { title: 'All boards on one canvas', href: '#/landscape', level: 1 } };
    groups = m.areas.map(a => ({ id: a.id, title: a.title, href: `#/map/${a.id}`, items: [...(extra[a.id] ? [extra[a.id]] : []), ...a.groups.flatMap(g => g.topics.filter(s => topics[s]).map(s => ({ title: topics[s].title, href: `#/topic/${s}`, level: 1 })))] }));
  }
  let here = location.hash.split('?')[0] || '#/map';
  if (route.name === 'layouts') here = '#/layouts';
  if (route.name === 'landscape') here = '#/landscape';
  const openState = pref.get('tree', {});
  tree.innerHTML = groups.map(g => {
    const items = g.items.filter(i => !q || i.title.toLowerCase().includes(q) || g.title.toLowerCase().includes(q));
    if (q && !items.length) return '';
    const active = g.href === here || items.some(i => i.href === here);
    const all = g.href ? [{ title: 'Overview', href: g.href, level: 1 }, ...items] : items;
    return `<details data-g="${esc(g.title)}"${q || active || openState[g.title] ? ' open' : ''}><summary>${esc(g.title)}</summary>${all.map(i => `<a class="lvl${i.level || 1}" href="${esc(i.href)}"${i.href === here ? ' aria-current="page"' : ''}>${esc(i.title)}</a>`).join('')}</details>`;
  }).join('') || '<p style="color:var(--text-muted)">Nothing matches.</p>';
  tree.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
}

function closeMore(restore) {
  const open = document.querySelector('.hb-more');
  if (!open) return;
  open.remove();
  $('more-btn').setAttribute('aria-expanded', 'false');
  if (restore) $('more-btn').focus();
}
function toggleMore() {
  if (document.querySelector('.hb-more')) return closeMore(true);
  const items = RAIL.filter(([n]) => !TABS[n]).map(([n, label]) => `<a class="tk-nav-item${route.name === n ? ' is-current' : ''}" href="#/${n}">${icon(RAIL_ICON[n])}${label}</a>`).join('');
  const el = document.createElement('div');
  el.className = 'hb-more';
  el.innerHTML = `<div class="hb-more-scrim"></div><nav class="tk-nav-menu hb-more-sheet tk-anim-rise" aria-label="More sections">${items}</nav>`;
  el.querySelector('.hb-more-scrim').addEventListener('click', () => closeMore(true));
  el.addEventListener('click', e => { if (e.target.closest('a')) closeMore(); });
  $('overlay').append(el);
  $('more-btn').setAttribute('aria-expanded', 'true');
  el.querySelector('a').focus();
}

let rendered = false;
async function render() {
  const my = ++token;
  route = parse();
  const view = views[route.name] || mapView;
  cleanup?.(); cleanup = null;
  document.querySelectorAll('#overlay [data-view]').forEach(n => n.remove());
  if (route.name !== 'bible') lastExplore = location.hash || '#/map'; else pref.set('bible', location.hash);
  main.replaceChildren(); main.scrollTop = 0; main.style.cssText = ''; $('status-extra').textContent = '';
  if (narrow()) app.classList.add('side-closed');
  closeMore();
  track(location.hash.split('?')[0] || '#/map');
  const el = document.createElement('div'); el.className = 'hb-view'; el.style.cssText = 'height:100%;position:relative'; main.append(el);
  // Opening a page zooms out and slides in; going back arrives from the other side.
  if (rendered) {
    const opens = route.name === 'topic' || (route.name === 'map' && route.parts.length);
    if (direction() === 'back') el.classList.add('hb-enter-back'); else if (opens) el.classList.add('hb-enter');
    el.addEventListener('animationend', () => el.classList.remove('hb-enter', 'hb-enter-back'), { once: true });
  }
  $('status-route').textContent = route.hash;
  const at = views[route.name] ? route.name : 'map';
  document.querySelectorAll('.hb-rail a').forEach(a => { a.classList.toggle('is-active', a.dataset.name === at); a.toggleAttribute('aria-current', a.dataset.name === at); });
  $('more-btn').classList.toggle('is-active', ['landscape', 'learn', 'agents'].includes(at));
  drawTree(); drawFaces();
  try {
    const done = await view.mount(el, route, { status: s => { $('status-extra').textContent = s; } });
    if (my !== token) done?.(); else cleanup = done || null;
    // A keyboard reader who followed a link inside the page carries on from the new page.
    if (my === token && route.name !== 'search' && document.activeElement === document.body && rendered) main.focus({ preventScroll: true });
    rendered = true;
    const crumbs = (await view.crumbs?.(route)) || [{ title: RAIL.find(r => r[0] === route.name)?.[1] || 'Map' }];
    if (my !== token) return;
    $('crumbs').innerHTML = crumbs.map(c => `<span>/</span>${c.href ? `<a href="${esc(c.href)}">${esc(c.title)}</a>` : `<span>${esc(c.title)}</span>`}`).join('');
    document.title = `${crumbs.at(-1).title} · Toolkit Handbook`;
  } catch (err) {
    console.error(err);
    el.innerHTML = `<div class="hb-page"><div class="tk-banner tk-banner--danger">This view failed to load: ${esc(err.message)}</div><p><button class="tk-button tk-button--secondary" onclick="location.reload()">Retry loading</button></p></div>`;
  }
}

function init() {
  const stored = pref.get('theme', null);
  setTheme(stored || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  document.querySelector('.hb-rail').innerHTML = RAIL.map(([n, label]) => `<a class="tk-button tk-button--ghost tk-button--icon${TABS[n] ? '' : ' hb-rail-extra'}" data-name="${n}" href="#/${n}" aria-label="${label}" data-tip="${label}">${icon(RAIL_ICON[n])}<span class="hb-tab-label" aria-hidden="true">${TABS[n] || ''}</span></a>`).join('')
    + `<button type="button" id="more-btn" class="tk-button tk-button--ghost tk-button--icon hb-rail-more" aria-label="More sections" aria-expanded="false">${icon('list')}<span class="hb-tab-label" aria-hidden="true">More</span></button>`;
  $('more-btn').addEventListener('click', toggleMore);
  $('side-btn').innerHTML = icon('list');
  $('side-btn').addEventListener('click', () => app.classList.toggle('side-closed'));
  $('refpane-close').addEventListener('click', () => face('explore'));
  document.querySelector('.hb-skip').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  document.querySelector('.hb-bible-ico').innerHTML = icon('book', 18);
  // Clicking the rail icon of the current section opens or closes the contents panel.
  document.querySelector('.hb-rail').addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (a.dataset.name === route.name) { e.preventDefault(); app.classList.toggle('side-closed'); if (location.hash !== a.getAttribute('href')) go(a.getAttribute('href')); }
  });
  $('bible-btn').addEventListener('click', e => { const last = pref.get('bible', null); if (last && route.name !== 'bible') { e.preventDefault(); go(last); } });
  $('theme-btn').addEventListener('click', toggleTheme);
  $('bell-btn').addEventListener('click', toggleTray);
  $('search-btn').addEventListener('click', () => openSearch());
  side.querySelector('.hb-faces').addEventListener('click', e => { const b = e.target.closest('[data-face]'); if (b) face(b.dataset.face); });
  $('side-filter').addEventListener('input', drawTree);
  // Remember only what the reader opened or closed, not what opened itself around the current page.
  tree.addEventListener('click', e => {
    const d = e.target.closest('summary')?.parentElement;
    if (d) { const s = pref.get('tree', {}); s[d.dataset.g] = !d.open; pref.set('tree', s); }
    else if (narrow() && e.target.closest('a')) app.classList.add('side-closed');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (document.querySelector('.hb-more')) return closeMore(true);
      if (narrow() && !app.classList.contains('side-closed')) { app.classList.add('side-closed'); $('side-btn').focus(); return; }
    }
    if (e.target.closest('input,textarea,select,[contenteditable]')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return openSearch(); }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { '/': () => openSearch(), b: () => $('bible-btn').click(), t: toggleTheme, e: () => face('explore'), s: () => face('both'), r: () => face('reference') }[e.key.toLowerCase()];
    if (k) { e.preventDefault(); k(); }
  });
  initTooltips();
  loadJSON('data/tokens.json').then(t => { $('status-version').textContent = `${t.name} 0.3.0 · Canvas`; });
  addEventListener('hashchange', render);
  render();
}
init();
