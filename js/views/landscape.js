/**
 * The Landscape (spec 5.7): the 15 Canvas boards at their canvas.json positions, with clickable
 * callouts, an Inspector, a Tour, a minimap and a row navigator.
 * Routes: #/landscape · #/landscape?x&y&z (x,y = canvas point at the centre) ·
 * #/landscape/board/<Name> [?flash=<term or slug> | ?tour=<pin>]
 */
import { panzoom } from '../panzoom.js';
import { loadJSON, loadTopics, pref } from '../store.js';
import { esc, h } from '../ui.js';
import { SCREENS, ROWS, BOARD_TOPICS, TERMS, slugTitle } from '../landscape-data.js';
import { loadBoard } from '../landscape-boards.js';
import { inspectorHTML } from '../landscape-inspector.js';

const MAX = 2, FAR = 0.25, TOP = 56;
const nameOf = file => file.replace(/\.dc\.html$/, '');
const union = rects => {
  const x = Math.min(...rects.map(r => r.x)), y = Math.min(...rects.map(r => r.y));
  return { x, y, w: Math.max(...rects.map(r => r.x + r.w)) - x, h: Math.max(...rects.map(r => r.y + r.h)) - y };
};
const HINT = 'Click any board, card or swatch for its topic. Press Tour to step through a screen’s callouts. Style Bible is top right.';

async function mount(el, route, ctx) {
  const [canvas, calloutData, topics] = await Promise.all([loadJSON('data/canvas.json'), loadJSON('data/callouts.json'), loadTopics().catch(() => ({}))]);
  const boards = canvas.order.map(f => ({ name: nameOf(f), ...canvas.boards[f], status: 'idle', callouts: [] }));
  const byName = Object.fromEntries(boards.map(b => [b.name, b]));
  const sticky = canvas.notes.howto;
  const bounds = union([...boards, { x: sticky.x, y: 0, w: sticky.w, h: 1 }]);
  const narrow = () => matchMedia('(max-width:639px)').matches;
  const MIN = narrow() ? 0.03 : 0.05; // phones need to go further out to see every board
  const titleOf = (slug, term) => topics[slug]?.title || (slug?.startsWith('board-') ? byName[slug.slice(6)]?.title : null) || term || (slug ? slugTitle(slug) : 'Topic');
  const abort = new AbortController();
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...opts, signal: abort.signal });

  const root = h(`<div class="ls">
    <div class="ls-stage">
      <div class="ls-vp" aria-label="Boards canvas. Arrow keys pan, plus and minus zoom, 0 fits all, square brackets change board."><div class="ls-world"></div></div>
      <div class="ls-top ls-float">
        <div class="tk-tabs ls-rows-nav" role="group" aria-label="Rows">${ROWS.map(r => `<button class="tk-tab" data-row="${r.id}">${r.title}</button>`).join('')}</div>
        <button class="tk-button tk-button--ghost tk-button--sm" data-act="fit" data-tip="Fit all" data-kbd="0">Fit all</button>
        <button class="tk-button tk-button--secondary tk-button--sm" data-act="tour" data-tip="Step through a screen’s callouts">Tour</button>
      </div>
      <div class="ls-errors tk-banner tk-banner--danger" role="alert" hidden><span></span><button class="tk-button tk-button--secondary tk-button--sm" data-act="retry">Retry loading</button></div>
      <details class="ls-near ls-float"><summary>Topics near here</summary><div class="ls-near__list"></div></details>
      <div class="ls-map ls-float"><svg role="img" aria-label="Minimap. Click to jump."></svg></div>
      <div class="ls-bar ls-bar--h" aria-hidden="true"><i></i></div><div class="ls-bar ls-bar--v" aria-hidden="true"><i></i></div>
      <section class="ls-tour ls-float" aria-label="Tour" hidden></section>
    </div>
    <aside class="ls-insp" aria-label="Inspector" data-side="right" hidden></aside>
  </div>`);
  el.append(root);
  const $ = s => root.querySelector(s);
  const vp = $('.ls-vp'), world = $('.ls-world'), insp = $('.ls-insp'), tourEl = $('.ls-tour'), near = $('.ls-near'), errors = $('.ls-errors'), map = $('.ls-map svg');

  /* ---------- world: notes, stickies, board frames ---------- */
  for (const n of Object.values(canvas.notes)) {
    if (n.kind === 'title1') world.append(h(`<h2 class="ls-title" style="left:${n.x}px;top:${n.y}px">${esc(n.text)}</h2>`));
    else world.append(h(`<div class="ls-stickies" style="left:${n.x}px;top:${n.y}px;width:${n.w}px"><p class="ls-sticky">${esc(n.text)}</p><p class="ls-sticky ls-sticky--hb">${esc(HINT)}</p></div>`));
  }
  const hots = new WeakMap();
  function hot(node, item, { tab = false, label } = {}) {
    hots.set(node, item);
    node.classList.add('ls-hot');
    node.dataset.tip = `Open topic: ${titleOf(item.slug, item.term)}`;
    if (tab) { node.tabIndex = 0; node.setAttribute('role', 'button'); if (label) node.setAttribute('aria-label', label); }
    else node.tabIndex = -1;
  }
  for (const b of boards) {
    b.el = h(`<div class="ls-board" data-board="${b.name}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">
      <button class="ls-label" data-tip="Open topic: ${esc(b.title)}">${esc(b.title)}</button><div class="ls-board__body"></div></div>`);
    b.body = b.el.lastElementChild;
    b.label = b.el.firstElementChild;
    placeholder(b);
    world.append(b.el);
  }
  function placeholder(b) {
    b.body.replaceChildren(h(`<div class="ls-ph"><b>${esc(b.title)}</b><span>${b.w} × ${b.h}</span>${b.status === 'error' ? '<span class="ls-ph__fail">Failed to load</span>' : ''}</div>`));
  }
  function load(b) {
    if (b.status === 'ready') return Promise.resolve(true);
    if (b.status === 'loading') return b.promise;
    b.status = 'loading';
    b.promise = loadBoard(b.name, b.body, calloutData, hot).then(({ sheet, callouts }) => {
      Object.assign(b, { status: 'ready', sheet, callouts });
      return true;
    }, err => {
      console.warn(err.message);
      b.status = 'error'; placeholder(b);
      return false;
    }).finally(drawErrors);
    return b.promise;
  }
  function drawErrors() {
    const bad = boards.filter(b => b.status === 'error');
    errors.hidden = !bad.length;
    errors.firstElementChild.textContent = bad.length === 1 ? `${bad[0].title} did not load.` : `${bad.length} boards did not load.`;
  }

  /* ---------- view ---------- */
  let view = { x: 0, y: 0, z: 1 }, lastK = 0, lastZ = 0, settle = 0, moving = 0, userMoved = false, ready = false;
  const size = () => ({ w: vp.clientWidth, h: vp.clientHeight });
  // Measured on the whole view, so opening the Inspector does not shift the remembered position.
  const whole = () => ({ w: root.clientWidth, h: root.clientHeight });
  const centre = () => { const s = whole(); return { cx: Math.round((s.w / 2 - view.x) / view.z), cy: Math.round((s.h / 2 - view.y) / view.z), z: +view.z.toFixed(4) }; };
  const visibleRect = (grow = 0) => { const s = size(); return { x: (-view.x - s.w * grow) / view.z, y: (-view.y - s.h * grow) / view.z, w: s.w * (1 + 2 * grow) / view.z, h: s.h * (1 + 2 * grow) / view.z }; };
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

  function changed(v) {
    if (v.z <= 0) return; // an animation's first frame can overshoot
    view = v;
    const far = v.z < FAR;
    root.classList.toggle('is-far', far);
    if (Math.abs(v.z - lastZ) > lastZ * 0.04) {
      lastZ = v.z;
      for (const b of boards) b.label.style.fontSize = `${far ? Math.min(12 / v.z, b.w / 10) : Math.max(20, Math.min(12 / v.z, 36))}px`;
      world.querySelectorAll('.ls-title').forEach(t => { t.style.fontSize = `${Math.max(40, Math.min(14 / v.z, 200))}px`; t.style.lineHeight = '1.2'; });
      const k = 1.25 ** Math.round(Math.log(1 / v.z) / Math.log(1.25));
      if (k !== lastK) world.style.setProperty('--ls-k', (lastK = k));
    }
    // will-change only while moving, so text is re-rastered sharp at rest.
    world.style.willChange = 'transform';
    clearTimeout(moving); moving = setTimeout(() => { world.style.willChange = ''; }, 250);
    drawMap();
    ctx.status(`${Math.round(v.z * 100)}% · x ${centre().cx} y ${centre().cy}`);
    clearTimeout(settle); settle = setTimeout(settled, 140);
  }
  function settled() {
    if (!ready) return;
    const seen = visibleRect(0.5);
    boards.forEach(b => { if (b.status === 'idle' && overlap(seen, b)) load(b); });
    pref.set('ls.view', centre());
    // Once the reader moves away from a linked board, the plain route remembers where they are.
    if (userMoved && !tour && location.hash.startsWith('#/landscape') && location.hash !== '#/landscape') history.replaceState(null, '', '#/landscape');
    drawNear();
    const now = currentRow();
    root.querySelectorAll('[data-row]').forEach(t => {
      const is = t.dataset.row === now?.id, strip = t.parentElement;
      t.classList.toggle('is-active', is); t.setAttribute('aria-pressed', is);
      if (is) strip.scrollLeft = t.offsetLeft - strip.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2;
    });
  }

  const pz = panzoom(vp, world, { bounds, min: MIN, max: MAX, onChange: changed });

  /** Animate so that `rect` fills the part of the viewport not covered by floating bars. */
  function fly(rect, { animate = true, maxZ = 1, pad = narrow() ? 12 : 64, top = TOP, bottom = 0 } = {}) {
    const s = size(), height = s.h - top - bottom;
    const z = Math.max(MIN, Math.min(maxZ, (s.w - pad * 2) / rect.w, (height - pad * 2) / rect.h));
    pz.set({ z, x: (s.w - rect.w * z) / 2 - rect.x * z, y: top + (height - rect.h * z) / 2 - rect.y * z }, animate);
  }
  const fitBoard = b => { current = b.name; load(b); fly(b, { pad: narrow() ? 8 : 64, maxZ: 1 }); };
  function goRow(row) {
    const list = row.boards.map(n => byName[n]);
    const note = canvas.notes[row.note];
    list.forEach(load);
    if (narrow()) return fitBoard(list[0]);
    current = list[0].name;
    fly(union(note ? [...list, { x: note.x, y: note.y, w: 1, h: 48 }] : list), { pad: 32 });
  }

  let current = null;
  /** The board under (or nearest to) the middle of the screen. */
  function nearest(names = canvas.order.map(nameOf)) {
    const c = centre(), dist = b => Math.hypot(Math.max(b.x - c.cx, 0, c.cx - b.x - b.w), Math.max(b.y - c.cy, 0, c.cy - b.y - b.h));
    return names.map(n => byName[n]).reduce((a, b) => dist(b) < dist(a) ? b : a);
  }
  const currentRow = () => { const b = nearest(); return ROWS.find(r => r.boards.includes(b.name)); };
  function stepBoard(d) {
    const names = boards.map(b => b.name);
    const from = current && overlap(visibleRect(), byName[current]) ? current : nearest().name;
    fitBoard(byName[names[(names.indexOf(from) + d + names.length) % names.length]]);
  }

  /* ---------- minimap and edge indicators ---------- */
  map.setAttribute('viewBox', `${bounds.x - 200} ${bounds.y - 200} ${bounds.w + 400} ${bounds.h + 400}`);
  map.innerHTML = boards.map(b => `<rect class="ls-map__board" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="80"/>`).join('') + '<rect class="ls-map__view" rx="60"/>';
  const mapView = map.lastElementChild;
  function drawMap() {
    const r = visibleRect();
    for (const [k, v] of Object.entries({ x: r.x, y: r.y, width: r.w, height: r.h })) mapView.setAttribute(k, v);
    const bar = (sel, from, len, min, total, horizontal) => {
      const i = $(sel).firstElementChild, a = Math.max(0, Math.min(1, (from - min) / total)), b = Math.max(0, Math.min(1, (from + len - min) / total));
      i.style[horizontal ? 'left' : 'top'] = `${Math.min(a, 0.97) * 100}%`;
      i.style[horizontal ? 'width' : 'height'] = `${Math.max(0.03, b - a) * 100}%`;
    };
    bar('.ls-bar--h', r.x, r.w, bounds.x, bounds.w, true);
    bar('.ls-bar--v', r.y, r.h, bounds.y, bounds.h, false);
  }
  function mapJump(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse()), s = size();
    userMoved = true;
    pz.set({ x: s.w / 2 - p.x * view.z, y: s.h / 2 - p.y * view.z });
  }
  on(map, 'pointerdown', e => { map.setPointerCapture(e.pointerId); mapJump(e); });
  on(map, 'pointermove', e => { if (map.hasPointerCapture(e.pointerId)) mapJump(e); });

  /* ---------- topics near here ---------- */
  near.open = pref.get('ls.near', el.clientWidth > 1500 && el.clientHeight > 700);
  on(near, 'toggle', () => { pref.set('ls.near', near.open); drawNear(); });
  const topicsOn = name => BOARD_TOPICS[name] || [...new Set((calloutData[SCREENS.indexOf(name)]?.specs || []).map(s => TERMS[s.term]).filter(Boolean))];
  let nearKey = '';
  function drawNear() {
    if (!near.open) return;
    const seen = visibleRect();
    let inView = boards.filter(b => overlap(seen, b) > Math.min(b.w * b.h, seen.w * seen.h) * 0.12);
    if (!inView.length) inView = [nearest()];
    const key = inView.map(b => b.name).join();
    if (key === nearKey) return;
    nearKey = key;
    const link = (slug, title, board) => `<button class="ls-row" data-slug="${esc(slug)}" data-board="${board}"><span class="ls-row__label">${esc(title)}</span></button>`;
    const done = new Set();
    near.lastElementChild.innerHTML = inView.map(b => {
      const items = inView.length > 3 ? [] : topicsOn(b.name).filter(s => !done.has(s) && done.add(s));
      return link(`board-${b.name}`, b.title, b.name) + items.map(s => `<div class="ls-near__sub">${link(s, titleOf(s), b.name)}</div>`).join('');
    }).join('');
  }

  /* ---------- highlighting ---------- */
  const lit = { hover: null, focus: null, pinned: null };
  let shown = null;
  function light(kind, callout) {
    lit[kind] = callout;
    const next = lit.hover || lit.focus || lit.pinned;
    if (next === shown) return;
    const paint = (c, yes) => {
      if (!c) return;
      [c.card, c.pin, c.anchor, c.card.querySelector('.pin'), ...c.lines].forEach(n => n?.classList.toggle('ls-lit', yes));
      byName[c.board].sheet?.classList.toggle('ls-dim', yes);
    };
    paint(shown, false); paint(shown = next, true);
  }
  const hotOf = node => { const n = node?.closest?.('.ls-hot'); return n && vp.contains(n) ? { node: n, item: hots.get(n) } : null; };
  on(vp, 'pointerover', e => light('hover', hotOf(e.target)?.item.callout || null));
  on(vp, 'pointerleave', () => light('hover', null));
  on(vp, 'focusin', e => {
    const hit = hotOf(e.target);
    light('focus', hit?.item.callout || null);
    // Keyboard focus off screen pans there (the browser's own scrolling is undone below).
    if (!e.target.matches(':focus-visible') || e.target === vp) return;
    const r = e.target.getBoundingClientRect(), v = vp.getBoundingClientRect();
    if (r.left < v.left || r.right > v.right || r.top < v.top + TOP || r.bottom > v.bottom) pz.panBy(v.left + v.width / 2 - (r.left + r.width / 2), v.top + v.height / 2 - (r.top + r.height / 2));
  });
  on(vp, 'focusout', () => light('focus', null));
  on(vp, 'scroll', () => { vp.scrollLeft = 0; vp.scrollTop = 0; });

  let flashTimer = 0, flashed = [];
  function unflash() { clearTimeout(flashTimer); flashed.forEach(n => n.classList.remove('ls-flash')); flashed = []; light('pinned', null); }
  function flash(nodes, callout) {
    unflash();
    flashed = nodes.filter(Boolean);
    void world.offsetWidth; // restart the animation
    flashed.forEach(n => n.classList.add('ls-flash'));
    if (callout) light('pinned', callout);
    flashTimer = setTimeout(unflash, 5000);
  }

  /* ---------- callout geometry ---------- */
  function rectOf(node) {
    const r = node.getBoundingClientRect(), v = vp.getBoundingClientRect(), now = new DOMMatrix(getComputedStyle(world).transform);
    return { x: (r.left - v.left - now.e) / now.a, y: (r.top - v.top - now.f) / now.a, w: r.width / now.a, h: r.height / now.a };
  }
  /** Card, pin and anchor together when they are close; otherwise the part of the screen around the pin. */
  function calloutRect(c) {
    const spot = [c.pin, c.anchor].filter(Boolean).map(rectOf);
    const all = union([rectOf(c.card), ...spot]);
    const s = size();
    if (all.w <= Math.max(1300, s.w) && all.h <= 900) {
      // Keep some of the screen around a tight pair, so the reader sees where it sits.
      const w = Math.max(all.w, narrow() ? 360 : 960), hh = Math.max(all.h, narrow() ? 260 : 620);
      return { x: all.x + (all.w - w) / 2, y: all.y + (all.h - hh) / 2, w, h: hh };
    }
    const a = union(spot.length ? spot : [rectOf(c.card)]);
    const w = Math.max(narrow() ? 360 : 720, Math.min(a.w + 120, 1100)), hh = Math.max(narrow() ? 260 : 440, Math.min(a.h + 120, 700));
    const p = c.pin ? rectOf(c.pin) : a;
    // A large anchor is framed from its pin so the pin stays in view.
    const cx = a.w > w ? p.x + p.w / 2 : a.x + a.w / 2, cy = a.h > hh ? p.y + p.h / 2 : a.y + a.h / 2;
    return { x: cx - w / 2, y: cy - hh / 2, w, h: hh };
  }

  /* ---------- Inspector ---------- */
  let inspected = null, returnFocus = null, rowActions = [];
  function appearances(slug) {
    return SCREENS.flatMap((name, i) => (calloutData[i]?.specs || []).filter(s => TERMS[s.term] === slug).map(s => ({ name, term: s.term })));
  }
  async function showCallout(name, term) {
    const b = byName[name];
    if (!await load(b) || !root.isConnected) return;
    const c = b.callouts.find(x => x.term === term);
    if (c) { current = name; fly(calloutRect(c), { bottom: narrow() && !insp.hidden ? insp.offsetHeight : 0 }); flash([c.card, c.pin, c.anchor], c); }
    else { const n = [...b.body.querySelectorAll('.ls-hot')].find(x => hots.get(x).term === term); if (n) { fly(rectOf(n)); flash([n]); } }
  }
  function openInspector(item, from) {
    endTour();
    const { slug, term, callout } = item;
    const board = byName[item.board];
    const isBoard = slug === `board-${item.board}`;
    let rows = [], rowsTitle = '';
    rowActions = [];
    const row = (label, sub, fn) => { rows.push({ label, sub, key: rowActions.push(fn) - 1 }); };
    if (isBoard && SCREENS.includes(item.board)) {
      rowsTitle = 'Callouts';
      if (board.callouts.length) board.callouts.forEach(c => row(`${c.n}. ${c.term}`, c.layer, () => { openInspector({ slug: c.slug, term: c.term, board: c.board, callout: c }); showCallout(c.board, c.term); }));
    } else if (isBoard) {
      rowsTitle = 'On this board';
      topicsOn(item.board).forEach(s => row(titleOf(s), '', () => openInspector({ slug: s, board: item.board })));
    } else if (slug) {
      rowsTitle = 'On the screens';
      appearances(slug).forEach(a => row(byName[a.name].title, a.term, () => showCallout(a.name, a.term)));
    }
    const wasHidden = insp.hidden;
    insp.innerHTML = inspectorHTML({
      slug, title: titleOf(slug, term), topic: topics[slug], callout, rows, rowsTitle,
      size: isBoard ? `${board.w} × ${board.h}` : '', canTour: SCREENS.includes(item.board)
    });
    insp.hidden = false;
    root.classList.add('has-insp');
    inspected = item;
    if (from) returnFocus = from;
    light('pinned', callout || null);
    // Keep the thing that was clicked in view once the Inspector takes its space.
    if (wasHidden && from?.isConnected && !from.matches('.ls-board')) requestAnimationFrame(() => {
      const r = from.getBoundingClientRect(), v = vp.getBoundingClientRect();
      const right = narrow() ? v.right : insp.getBoundingClientRect().left, bottom = narrow() ? insp.getBoundingClientRect().top : v.bottom;
      const dx = r.right > right && r.left > v.left + 24 ? -Math.min(r.right - right + 16, r.left - v.left - 16) : 0;
      const dy = r.bottom > bottom && r.top > v.top + TOP ? -Math.min(r.bottom - bottom + 16, r.top - v.top - TOP) : 0;
      if (dx || dy) pz.panBy(dx, dy);
    });
    insp.querySelector('.ls-insp__title').focus({ preventScroll: true });
  }
  function closeInspector(restore = true) {
    if (insp.hidden) return;
    insp.hidden = true; inspected = null;
    root.classList.remove('has-insp');
    light('pinned', null);
    if (restore && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  }
  const openBoard = (b, from) => openInspector({ kind: 'board', slug: `board-${b.name}`, board: b.name, term: b.title }, from);
  /** Store the exact view in history so Back returns to it. */
  const keepView = () => { const c = centre(); history.replaceState(null, '', `#/landscape?x=${c.cx}&y=${c.cy}&z=${c.z}`); };
  on(insp, 'click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    const key = e.target.closest('[data-key]')?.dataset.key;
    if (act === 'close') closeInspector();
    else if (act === 'tour') startTour(inspected.board, inspected.callout?.n);
    else if (act === 'open') keepView();
    else if (key !== undefined) rowActions[key]();
  });
  // Scrolling inside a panel must not also pan the canvas.
  for (const panel of [insp, near]) on(panel, 'keydown', e => { if (e.key.startsWith('Arrow')) e.stopPropagation(); });

  /* ---------- Tour ---------- */
  let tour = null;
  async function startTour(name, n = 1) {
    if (!SCREENS.includes(name)) name = nearest(SCREENS).name;
    const b = byName[name];
    closeInspector(false);
    unflash();
    current = name;
    if (!await load(b) || !root.isConnected || !b.callouts.length) return;
    tour = { board: b, i: Math.max(0, b.callouts.findIndex(c => c.n === n)) };
    tourEl.hidden = false;
    root.classList.add('has-tour');
    drawTour();
    tourEl.querySelector('[data-act="next"]').focus({ preventScroll: true });
  }
  function drawTour() {
    const { board, i } = tour, c = board.callouts[i], last = i === board.callouts.length - 1;
    const had = tourEl.contains(document.activeElement) && document.activeElement.dataset.act;
    tourEl.innerHTML = `
      <div class="ls-tour__head"><p class="hb-kicker">Tour · ${esc(board.title)}</p>
        <span class="ls-tour__count">${i + 1} of ${board.callouts.length}</span>
        <button class="tk-button tk-button--ghost tk-button--sm" data-act="end" data-tip="End tour" data-kbd="Esc">End tour</button></div>
      <div class="ls-rule" aria-live="polite"><span class="pin">${c.n}</span><div><b>${esc(c.term)}</b> <span class="ls-layer">${esc(c.layer)}</span><p>${esc(c.why)}</p><p class="ls-tok">${esc(c.tok)}</p></div></div>
      <div class="ls-tour__foot">
        <button class="tk-button tk-button--secondary" data-act="prev"${i ? '' : ' disabled'}>Previous</button>
        <button class="tk-button tk-button--primary" data-act="next">${last ? 'Finish' : 'Next'}</button>
        ${c.slug ? `<a class="tk-button tk-button--ghost" href="#/topic/${c.slug}" data-act="open">Open full page</a>` : ''}
      </div>`;
    if (had) (tourEl.querySelector(`[data-act="${had}"]:not(:disabled)`) || tourEl.querySelector('[data-act="next"]')).focus({ preventScroll: true });
    light('pinned', c);
    fly(calloutRect(c), { maxZ: 1.1, pad: narrow() ? 16 : 48, bottom: tourEl.offsetHeight + 16 });
    history.replaceState(null, '', `#/landscape/board/${board.name}?tour=${c.n}`);
  }
  function stepTour(d) {
    const i = tour.i + d;
    if (i >= tour.board.callouts.length) return endTour(true);
    if (i < 0) return;
    tour.i = i; drawTour();
  }
  function endTour(showBoard = false) {
    if (!tour) return;
    const b = tour.board;
    tour = null; userMoved = true;
    tourEl.hidden = true;
    root.classList.remove('has-tour');
    light('pinned', null);
    history.replaceState(null, '', '#/landscape');
    if (showBoard) fitBoard(b);
  }
  on(tourEl, 'click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'next') stepTour(1); else if (act === 'prev') stepTour(-1); else if (act === 'end') endTour(true); else if (act === 'open') keepView();
  });

  /* ---------- pointer and keyboard ---------- */
  let pending = 0, lastTap = null;
  function activate(hit, from) {
    const c = hit.item.callout;
    if (tour && c && c.board === tour.board.name) { tour.i = tour.board.callouts.indexOf(c); return drawTour(); }
    openInspector(hit.item, from);
  }
  on(vp, 'click', e => {
    e.preventDefault(); // board links and buttons are pictures
    clearTimeout(pending);
    const label = e.target.closest('.ls-label');
    const hit = hotOf(e.target);
    if (label) return openBoard(byName[label.parentElement.dataset.board], label);
    if (hit) return activate(hit, e.target.closest('[tabindex="0"]') || hit.item.callout?.card || hit.node);
    const frame = e.target.closest('.ls-board');
    if (!frame) return;
    const b = byName[frame.dataset.board];
    if (b.status === 'error') return load(b);
    // Double click or double tap fits the board; a single one opens its topic.
    if (lastTap && lastTap.b === b && e.timeStamp - lastTap.t < 350) { lastTap = null; return fitBoard(b); }
    lastTap = { b, t: e.timeStamp };
    pending = setTimeout(() => openBoard(b, frame), 360);
  });
  on(vp, 'keydown', e => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.target.matches('.ls-label')) return;
    const hit = hotOf(e.target);
    if (hit) { e.preventDefault(); activate(hit, e.target); }
  });
  for (const type of ['pointerdown', 'wheel']) on(vp, type, () => { userMoved = true; }, { passive: true });
  on(window, 'keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select')) return;
    if (e.key === 'Escape') {
      if (tour) endTour(true); else closeInspector();
    } else if (tour && ['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp'].includes(e.key)) {
      e.preventDefault(); e.stopPropagation(); // the arrows step the tour instead of panning
      stepTour(e.key === 'ArrowRight' || e.key === 'PageDown' ? 1 : -1);
    } else if (e.key === '[' || e.key === ']') {
      e.preventDefault(); userMoved = true; endTour(); stepBoard(e.key === ']' ? 1 : -1);
    } else if (e.key === 'Home') {
      e.preventDefault(); userMoved = true; endTour(); goRow(ROWS[0]);
    } else if (/^(Arrow|[-+=01]$)/.test(e.key)) userMoved = true;
  }, { capture: true });
  on($('.ls-top'), 'click', e => {
    const t = e.target.closest('button'); if (!t) return;
    userMoved = true;
    if (t.dataset.row) { endTour(); goRow(ROWS.find(r => r.id === t.dataset.row)); }
    else if (t.dataset.act === 'fit') { endTour(); fly(bounds, { pad: 16 }); }
    else if (tour) endTour(true);
    else startTour(current && overlap(visibleRect(), byName[current]) ? current : nearest(SCREENS).name);
  });
  on(errors, 'click', e => { if (e.target.closest('[data-act="retry"]')) boards.filter(b => b.status === 'error').forEach(load); });
  on(near, 'click', e => {
    const t = e.target.closest('[data-slug]');
    if (t) openInspector({ slug: t.dataset.slug, board: t.dataset.board }, t);
  });
  const resize = new ResizeObserver(() => { drawMap(); clearTimeout(settle); settle = setTimeout(settled, 140); });
  resize.observe(vp);

  /* ---------- starting position ---------- */
  const q = route.query;
  const last = pref.get('ls.view', null);
  const at = v => { const s = whole(); pz.set({ z: v.z, x: s.w / 2 - v.cx * v.z, y: s.h / 2 - v.cy * v.z }); };
  const target = route.parts[0] === 'board' ? byName[route.parts[1]] : null;
  if ([q.x, q.y, q.z].every(v => v !== undefined && Number.isFinite(+v))) at({ cx: +q.x, cy: +q.y, z: +q.z });
  else if (last) at(last);
  else fly(bounds, { animate: false, pad: 16 });
  ready = true;

  if (target) (async () => {
    if (!q.tour && !q.flash) return fitBoard(target);
    current = target.name;
    if (!await load(target) || !root.isConnected) return fitBoard(target);
    if (q.tour) return startTour(target.name, +q.tour || 1);
    const want = q.flash.trim().toLowerCase();
    const found = target.callouts.find(c => c.term.toLowerCase() === want) || target.callouts.find(c => c.slug === want);
    if (found) { fly(calloutRect(found)); return flash([found.card, found.pin, found.anchor], found); }
    const nodes = [...target.body.querySelectorAll('.ls-hot')];
    const node = nodes.find(n => hots.get(n).term?.toLowerCase() === want) || nodes.find(n => hots.get(n).slug === want || hots.get(n).slug === TERMS[q.flash]);
    if (!node) return fitBoard(target);
    fly(rectOf(node), { pad: narrow() ? 24 : 160 }); flash([node]);
  })();

  return () => {
    if (!tour) pref.set('ls.view', centre());
    abort.abort(); resize.disconnect(); pz.destroy();
    [settle, moving, pending, flashTimer].forEach(clearTimeout);
  };
}

export default {
  mount,
  async crumbs(route) {
    const base = { title: 'Boards', href: '#/landscape' };
    if (route.parts[0] !== 'board') return [{ title: 'Boards' }];
    const canvas = await loadJSON('data/canvas.json');
    const title = canvas.boards[`${route.parts[1]}.dc.html`]?.title;
    return title ? [base, { title }] : [{ title: 'Boards' }];
  }
};
