/** Boards inside topic pages: scaled board renders, "Where it appears" and the board-<Name> topics. */
import { esc, h } from './ui.js';
import { loadJSON, loadText } from './store.js';
import { appTheme, onThemeChange, seg, pressSeg, fmt } from './topic-util.js';

/** callouts.json lists the example screens in this order. */
const SCREENS = ['Phone1Builds', 'Phone2Detail', 'Phone3Notices', 'Desk1080Workspace', 'Desk1080Layers', 'Ultrawide', 'UHD4KOverview', 'UHD4KSplit'];
const termKey = s => String(s).trim().toLowerCase();

export async function boardsData() {
  const [callouts, canvas] = await Promise.all([loadJSON('data/callouts.json').catch(() => []), loadJSON('data/canvas.json').catch(() => ({ boards: {} }))]);
  const screens = Object.fromEntries(callouts.map((s, i) => [SCREENS[i], s]));
  const names = Object.keys(canvas.boards || {}).map(k => k.replace('.dc.html', ''));
  return { screens, names, meta: name => canvas.boards?.[name + '.dc.html'] };
}

export const boardHref = (name, term) => `#/landscape/board/${encodeURIComponent(name)}${term ? `?flash=${encodeURIComponent(term)}` : ''}`;

/**
 * Renders boards/<Name>.html into `box`, scaled to the box width (or `scale` 1 for actual size).
 * Returns {sheet, fit(actual), destroy}.
 */
export async function mountBoard(box, name, { onScale } = {}) {
  const doc = new DOMParser().parseFromString(await loadText(`boards/${name}.html`), 'text/html');
  const source = doc.querySelector('.sheet');
  if (!source) throw new Error(`No sheet in boards/${name}.html`);
  const sheet = document.importNode(source, true);
  sheet.querySelectorAll('script').forEach(n => n.remove());
  const w = parseFloat(sheet.style.width) || 1200, ht = parseFloat(sheet.style.height) || 800;
  const inner = h('<div class="tp-board__scale" inert aria-hidden="true"></div>');
  inner.append(sheet);
  box.replaceChildren(inner);
  let actual = false;
  const fit = (value = actual) => {
    actual = value;
    if (!box.clientWidth) return;
    const k = actual ? 1 : Math.min(1, box.clientWidth / w);
    box.classList.toggle('is-actual', actual);
    inner.style.cssText = `width:${w * k}px;height:${ht * k}px;--tp-k:${k}`;
    sheet.style.transform = `scale(${k})`;
    onScale?.(k);
  };
  const ro = new ResizeObserver(() => fit());
  ro.observe(box);
  fit();
  return { sheet, fit, destroy: () => ro.disconnect() };
}

/** "Where it appears": screens whose callouts use one of the topic's terms, plus its listed boards. */
export async function whereItAppears(el, topic) {
  const { screens, meta } = await boardsData();
  const terms = new Set((topic.terms || []).map(termKey));
  const found = [];
  for (const [name, screen] of Object.entries(screens)) {
    const specs = screen.specs.filter(s => terms.has(termKey(s.term)));
    if (specs.length) found.push({ name, title: `${screen.kind} · ${screen.title}`, specs });
  }
  for (const name of topic.boards || []) {
    if (!found.some(f => f.name === name) && meta(name)) found.push({ name, title: meta(name).title, specs: [] });
  }
  if (!found.length) return () => {};
  el.innerHTML = `<h2 class="hb-h2">Where it appears</h2><ul class="tp-where">${found.map(f => {
    const term = f.specs[0]?.term || topic.terms?.[0] || topic.title;
    return `<li><a class="tp-thumb" href="${esc(boardHref(f.name, term))}" data-board="${esc(f.name)}" aria-label="Show ${esc(f.title)} on Boards">
      <span class="tp-board"></span><span class="tp-thumb__title">${esc(f.title)}</span></a>
      ${f.specs.length ? `<ul>${f.specs.map(s => `<li><a href="${esc(boardHref(f.name, s.term))}">${esc(s.term)}</a><span>${esc(s.why)}</span></li>`).join('')}</ul>` : ''}</li>`;
  }).join('')}</ul>`;

  const live = [];
  let dead = false;
  // Render thumbnails only when scrolled near: the 4K boards are heavy.
  const io = new IntersectionObserver(entries => entries.forEach(async e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const box = e.target.querySelector('.tp-board');
    try {
      const board = await mountBoard(box, e.target.dataset.board);
      if (dead) return board.destroy();
      live.push(board);
      board.sheet.querySelectorAll('.co').forEach(co => { if (terms.has(termKey(co.querySelector('.co-term')?.textContent))) co.classList.add('tp-mark'); });
    } catch (err) { console.error(err); box.textContent = 'Preview unavailable'; }
  }), { rootMargin: '300px' });
  el.querySelectorAll('.tp-thumb').forEach(a => io.observe(a));
  return () => { dead = true; io.disconnect(); live.forEach(b => b.destroy()); };
}

/** Topic slug for a callout term, using each topic's `terms`. */
function slugForTerm(term, topics) {
  const k = termKey(term);
  const hit = Object.entries(topics).find(([s, t]) => !s.startsWith('board-') && t.terms?.some(x => termKey(x) === k));
  if (hit) return hit[0];
  const slug = k.replace(/[^a-z0-9]+/g, '-');
  return topics[slug] ? slug : null;
}

/** The big picture and table for a board-<Name> topic. */
export async function boardTopic(el, name, topics) {
  const { screens } = await boardsData();
  el.innerHTML = `<div class="tp-bar">${seg('btheme', 'Board theme', [['dark', 'Night'], ['light', 'Day']], appTheme())}${seg('bzoom', 'Board size', [['fit', 'Fit'], ['full', 'Actual size']], 'fit')}<span class="tp-grow"></span><span class="tp-layer" data-scale></span></div>
    <div class="tp-board tp-board--big" data-theme="${appTheme()}" tabindex="0" role="img" aria-label="Board ${esc(name)}"></div><div data-table></div>`;
  const box = el.querySelector('.tp-board'), scaleEl = el.querySelector('[data-scale]');
  const board = await mountBoard(box, name, { onScale: k => { scaleEl.textContent = `${Math.round(k * 100)}%`; } });
  el.addEventListener('click', e => {
    const b = e.target.closest('.tp-seg button'); if (!b) return;
    pressSeg(b.parentElement, b.dataset.v);
    if (b.parentElement.dataset.seg === 'btheme') box.dataset.theme = b.dataset.v;
    else board.fit(b.dataset.v === 'full');
  });
  const off = onThemeChange(() => { box.dataset.theme = appTheme(); pressSeg(el.querySelector('[data-seg="btheme"]'), appTheme()); });

  const table = el.querySelector('[data-table]');
  const link = term => { const s = slugForTerm(term, topics); return s ? `<a class="tk-link" href="#/topic/${esc(s)}">${esc(term)}</a>` : esc(term); };
  const screen = screens[name];
  if (screen) {
    const nums = new Map([...board.sheet.querySelectorAll('.co')].map(co => [co.querySelector('.co-term')?.textContent, Number(co.querySelector('.pin')?.textContent)]));
    const rows = screen.specs.map((s, i) => ({ ...s, n: nums.get(s.term) || i + 1 })).sort((a, b) => a.n - b.n);
    table.innerHTML = `<h2 class="hb-h2">Callouts</h2><div class="tp-scroll"><table class="tk-table tp-table"><thead><tr><th>Pin</th><th>Term</th><th>Layer</th><th>Why</th><th>Token or class</th></tr></thead><tbody>${rows.map(r =>
      `<tr><td class="m">${r.n}</td><th scope="row">${link(r.term)}</th><td>${esc(r.layer)}</td><td>${fmt(r.why)}</td><td class="m">${esc(r.tok)}</td></tr>`).join('')}</tbody></table></div>`;
  } else {
    const cards = [...board.sheet.querySelectorAll('.vc')].map(v => ({ n: v.querySelector('.num')?.textContent, t: v.querySelector('.t')?.textContent, d: v.querySelector('.d')?.textContent }));
    if (cards.length) table.innerHTML = `<h2 class="hb-h2">On this board</h2><div class="tp-scroll"><table class="tk-table tp-table"><thead><tr><th>No.</th><th>Term</th><th>Short line</th></tr></thead><tbody>${cards.map(c =>
      `<tr><td class="m">${esc(c.n)}</td><th scope="row">${link(c.t)}</th><td>${esc(c.d)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  return () => { off(); board.destroy(); };
}
