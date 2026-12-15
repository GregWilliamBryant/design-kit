/**
 * Live stage: the topic mock on its depth layer, with numbered callout pins measured from the DOM.
 * Wide: cards sit in the margins with elbow leader lines. Narrow or compare: cards stack below.
 */
import { esc, h } from './ui.js';
import { pref } from './store.js';
import { appTheme, themeWord, onThemeChange, seg, pressSeg, fmt } from './topic-util.js';

const BG = { void: 'Void', deck: 'Deck', floor: 'Floor', lift: 'Lift' };
const WIDE_FROM = 860;

/** Rectangles of everything readable in a mock, which pins should not cover. */
function textBoxes(root) {
  const boxes = [], range = document.createRange(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (!node.textContent.trim()) continue;
    range.selectNodeContents(node);
    boxes.push(...range.getClientRects());
  }
  for (const el of root.querySelectorAll('input,textarea,svg')) boxes.push(...el.getClientRects());
  return boxes;
}

/** Best centre for a 28px pin next to rect r. Candidates are tried in order of preference. */
function pinSpot(r, side, frame, words, others, placed) {
  const covered = (x, y, t) => Math.max(0, Math.min(x + 12, t.right) - Math.max(x - 12, t.left)) * Math.max(0, Math.min(y + 12, t.bottom) - Math.max(y - 12, t.top));
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const at = dir => {
    const near = dir === 'l' ? r.left - 9 : r.right + 9, far = dir === 'l' ? r.left - 17 : r.right + 17;
    return [[near, r.top - 5], [far, r.top - 2], [far, cy], [near, r.bottom + 5]];
  };
  const spots = [...at(side), ...at(side === 'l' ? 'r' : 'l'), [cx, r.top - 15], [cx, r.bottom + 15],
    [r.left + r.width * .75, r.top - 13], [r.right - 16, cy]];
  let best = null;
  spots.forEach(([px, py], i) => {
    const x = Math.min(frame.right - 15, Math.max(frame.left + 15, px)), y = Math.min(frame.bottom - 15, Math.max(frame.top + 15, py));
    let cost = i * 6 + Math.hypot(x - px, y - py) * 4;
    for (const t of words) cost += covered(x, y, t);
    for (const t of others) cost += covered(x, y, t) * 1.5;
    for (const q of placed) cost += Math.max(0, 30 - Math.hypot(q.x - x, q.y - y)) * 100;
    if (!best || cost < best.cost) best = { x, y, cost };
  });
  return best;
}

export function createStage(host, topic) {
  const mock = topic.mock;
  const bg = BG[mock.bg] ? mock.bg : 'floor';
  const variants = topic.variants || [];
  const hasPins = !!mock.pins?.length || variants.some(v => v.pins?.length);
  let theme = 'auto', variant = 0, pinsOn = pref.get('callouts', true), maxWidth = null;
  let frames = [], items = [], raf = 0, lastWidth = 0, dead = false;

  const states = [{ label: 'Default', html: mock.html, pins: mock.pins }, ...variants.map(v => ({ label: v.label, html: v.html || mock.html, pins: v.pins || mock.pins, note: v.note }))];

  host.innerHTML = `
    <div class="tp-bar">
      ${seg('theme', 'Stage theme', [['dark', 'Night'], ['light', 'Day'], ['compare', 'Compare']], appTheme())}
      ${states.length > 1 ? seg('state', 'State', states.map((s, i) => [String(i), s.label]), '0') : ''}
      <span class="tp-end"><span class="tp-layer">${esc(BG[bg])} layer</span>
      ${hasPins ? `<button type="button" class="tk-button tk-button--ghost tk-button--sm tp-pinbtn" aria-pressed="${pinsOn}">Callouts ${pinsOn ? 'on' : 'off'}</button>` : ''}</span>
    </div>
    <div class="tp-canvas">
      <div class="tp-frames"></div>
      <svg class="tp-lines" aria-hidden="true"></svg>
      <ol class="tp-cards" aria-label="Callouts"></ol>
      <div class="tp-pins"></div>
    </div>
    <p class="tp-note" hidden></p>`;
  const canvas = host.querySelector('.tp-canvas'), framesEl = host.querySelector('.tp-frames'),
    svg = host.querySelector('.tp-lines'), cards = host.querySelector('.tp-cards'),
    pinsEl = host.querySelector('.tp-pins'), note = host.querySelector('.tp-note');

  const themes = () => theme === 'compare' ? ['dark', 'light'] : [theme === 'auto' ? appTheme() : theme];

  const ro = new ResizeObserver(entries => {
    // Only react to width changes of the canvas; our own layout changes its height.
    if (entries.some(e => e.target !== canvas || Math.round(e.contentRect.width) !== lastWidth)) schedule();
  });
  function schedule() { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); }

  function draw() {
    const s = states[variant];
    ro.disconnect(); ro.observe(canvas);
    const list = themes();
    canvas.classList.toggle('is-compare', list.length > 1);
    framesEl.innerHTML = list.map(t => `<div class="tp-frame tp-bg-${bg}" data-theme="${t}">
      ${list.length > 1 ? `<span class="tp-frame__tag">${themeWord(t)}</span>` : ''}
      <div class="tp-mock">${s.html}</div></div>`).join('');
    frames = [...framesEl.children].map(el => ({ el, mock: el.querySelector('.tp-mock') }));
    frames.forEach(f => ro.observe(f.mock));
    note.hidden = !s.note; note.innerHTML = s.note ? fmt(s.note) : '';

    cards.innerHTML = ''; pinsEl.innerHTML = '';
    // A state may not show every part the default callouts point at: list only those it does.
    const shown = (pinsOn ? s.pins || [] : []).filter(p => { if (!variant) return true; try { return !!frames[0].mock.querySelector(p.sel); } catch { return false; } });
    items = shown.map((p, i) => {
      const card = h(`<li class="co tp-co" tabindex="0"><span class="pin" aria-hidden="true"></span>
        <div class="co-top"><span class="co-term">${esc(p.title)}</span></div>
        <div class="co-why">${fmt(p.text)}</div>${p.tok ? `<div class="co-tok">${esc(p.tok)}</div>` : ''}</li>`);
      cards.append(card);
      const item = { p, i, card, targets: [], pins: [] };
      for (const f of frames) {
        let target = null;
        try { target = f.mock.querySelector(p.sel); } catch { /* bad selector in data */ }
        const pin = h(`<span class="pin tp-pin" data-theme="${f.el.dataset.theme}" aria-hidden="true"></span>`);
        pinsEl.append(pin);
        item.targets.push(target); item.pins.push(pin);
      }
      const on = () => highlight(item, true), off = () => highlight(item, false);
      for (const el of [card, ...item.pins]) { el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); }
      card.addEventListener('focus', on); card.addEventListener('blur', off);
      item.pins.forEach(pin => pin.addEventListener('click', () => card.focus({ preventScroll: false })));
      return item;
    });
    cards.hidden = !items.length;
    lastWidth = -1;
    layout();
  }

  function highlight(item, on) {
    item.card.classList.toggle('is-hl', on);
    item.pins.forEach(p => p.classList.toggle('is-hl', on));
    item.targets.forEach(t => t?.classList.toggle('tp-hl', on));
    item.line?.classList.toggle('is-hl', on);
  }

  function layout() {
    if (dead) return;
    const width = canvas.clientWidth;
    lastWidth = width;
    const wide = items.length > 0 && frames.length === 1 && width >= WIDE_FROM;
    canvas.classList.toggle('is-wide', wide);
    const cardW = Math.round(Math.min(300, Math.max(230, width * .25))), gutter = 40;
    canvas.style.setProperty('--tp-card', cardW + 'px');
    canvas.style.setProperty('--tp-gutter', gutter + 'px');
    frames.forEach(f => { f.el.style.minHeight = ''; });
    items.forEach(it => { it.card.style.cssText = ''; it.line = null; });
    svg.innerHTML = '';
    const stageTheme = frames[0]?.el.dataset.theme;
    for (const el of [cards, svg]) wide ? el.dataset.theme = stageTheme : delete el.dataset.theme;
    if (!items.length) return;

    // 1. Which margin each pin belongs to, then number in reading order: left top to bottom, then right.
    const measure = el => el && el.getClientRects().length ? el.getBoundingClientRect() : null;
    const mockBox = frames[0].mock.getBoundingClientRect(), mid = mockBox.left + mockBox.width / 2;
    const found = [], missing = [];
    for (const it of items) {
      const r = measure(it.targets[0]);
      if (r) { it.cx = r.left + r.width / 2 - mid; it.top = r.top; it.left = r.left; found.push(it); }
      else { it.side = 'r'; missing.push(it); }
    }
    found.forEach(it => { it.side = it.cx < -1 ? 'l' : 'r'; });
    const half = Math.ceil(found.length / 2);
    for (const [from, to] of [['l', 'r'], ['r', 'l']]) {
      const same = found.filter(it => it.side === from).sort((a, b) => Math.abs(a.cx) - Math.abs(b.cx) || (from === 'r' ? a.left - b.left : b.left - a.left));
      same.slice(0, Math.max(0, same.length - half)).forEach(it => { it.side = to; });
    }
    // Stacked cards have no columns, so number straight down the picture.
    const order = [...found].sort((a, b) => (wide ? (a.side > b.side) - (a.side < b.side) : 0) || a.top - b.top || a.left - b.left).concat(missing);
    order.forEach((it, n) => {
      it.n = n + 1;
      it.card.querySelector('.pin').textContent = it.n;
      it.card.setAttribute('aria-label', `${it.n}. ${it.p.title}. ${it.p.text}`);
      it.pins.forEach(p => { p.textContent = it.n; });
      it.card.dataset.side = it.side;
    });
    if (order.some((it, n) => cards.children[n] !== it.card)) order.forEach(it => cards.append(it.card));

    // 2. Make the stage tall enough for each column of cards.
    if (wide) {
      order.forEach(it => { it.card.style.width = cardW + 'px'; });
      const need = ['l', 'r'].map(s => order.filter(it => it.side === s).reduce((sum, it) => sum + it.card.offsetHeight + 12, 20));
      frames[0].el.style.minHeight = Math.max(...need) + 'px';
    }

    // 3. Pins, on each frame: beside the element, at the spot that hides the least text.
    const c = canvas.getBoundingClientRect(), placed = [];
    const words = frames.map(f => textBoxes(f.mock));
    for (const it of order) {
      it.pins.forEach((pin, fi) => {
        const r = measure(it.targets[fi]);
        pin.hidden = !r;
        if (!r) return;
        const f = frames[fi].el.getBoundingClientRect();
        // Other controls count too, so a pin never looks as if it belongs to a neighbour.
        const target = it.targets[fi];
        const others = [...frames[fi].mock.querySelectorAll('button,.tk-button,.tk-status,.tk-kbd,input')]
          .filter(el => !el.contains(target) && !target.contains(el)).map(el => el.getBoundingClientRect());
        const { x, y } = pinSpot(r, it.side, f, words[fi], others, placed);
        placed.push({ x, y });
        pin.style.left = `${x - c.left - 14}px`; pin.style.top = `${y - c.top - 14}px`;
        if (fi === 0) { it.x = x - c.left; it.y = y - c.top; }
      });
    }
    if (!wide) return;

    // 4. Cards in the margins without overlap, then leader lines.
    const height = frames[0].el.offsetHeight;
    for (const side of ['l', 'r']) {
      const col = order.filter(it => it.side === side);
      let bottom = 0;
      for (const it of col) {
        it.h = it.card.offsetHeight;
        it.cardTop = Math.max(bottom + 12, (it.y ?? bottom) - 28, 12);
        bottom = it.cardTop + it.h;
      }
      let limit = height - 12;
      for (let k = col.length - 1; k >= 0; k--) {
        col[k].cardTop = Math.max(12, Math.min(col[k].cardTop, limit - col[k].h));
        limit = col[k].cardTop - 12;
      }
      col.forEach((it, k) => {
        const x = side === 'l' ? 16 : width - 16 - cardW;
        it.card.style.cssText = `left:${x}px;top:${it.cardTop}px;width:${cardW}px`;
        if (it.pins[0].hidden) return;
        const edge = side === 'l' ? x + cardW : x;
        const lane = 8 + (gutter - 16) * ((k + 1) / (col.length + 1));
        const mx = side === 'l' ? edge + lane : edge - lane;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        line.setAttribute('points', `${edge},${it.cardTop + 28} ${mx},${it.cardTop + 28} ${mx},${it.y} ${it.x},${it.y}`);
        svg.append(line);
        it.line = line;
      });
    }
  }

  // Hovering or focusing an element in the mock highlights its card, and the reverse (above).
  let hovered = null;
  const itemAt = node => {
    let best = null, bestEl = null;
    for (const it of items) for (const t of it.targets) {
      if (t && t.contains(node) && (!bestEl || bestEl.contains(t))) { best = it; bestEl = t; }
    }
    return best;
  };
  const hover = node => {
    const it = node ? itemAt(node) : null;
    if (it === hovered) return;
    if (hovered) highlight(hovered, false);
    hovered = it;
    if (it) highlight(it, true);
  };
  framesEl.addEventListener('pointerover', e => hover(e.target));
  framesEl.addEventListener('pointerleave', () => hover(null));
  framesEl.addEventListener('focusin', e => hover(e.target));
  framesEl.addEventListener('focusout', () => hover(null));
  // Mock links and forms are pictures: they must not navigate the Handbook.
  framesEl.addEventListener('click', e => { if (e.target.closest('a[href]')) e.preventDefault(); });
  framesEl.addEventListener('submit', e => e.preventDefault());

  host.addEventListener('click', e => {
    const b = e.target.closest('.tp-seg button');
    if (b) {
      const group = b.parentElement;
      pressSeg(group, b.dataset.v);
      if (group.dataset.seg === 'theme') theme = b.dataset.v; else variant = Number(b.dataset.v);
      hovered = null; draw();
    }
    const pb = e.target.closest('.tp-pinbtn');
    if (pb) {
      pinsOn = !pinsOn; pref.set('callouts', pinsOn);
      pb.setAttribute('aria-pressed', pinsOn); pb.textContent = `Callouts ${pinsOn ? 'on' : 'off'}`;
      hovered = null; draw();
    }
  });

  const offTheme = onThemeChange(() => {
    if (theme === 'compare') return schedule();
    theme = 'auto';
    pressSeg(host.querySelector('[data-seg="theme"]'), appTheme());
    draw();
  });
  const onResize = () => schedule();
  addEventListener('resize', onResize);
  document.fonts?.ready.then(schedule);
  document.fonts?.addEventListener('loadingdone', onResize);
  draw();

  return {
    /** Constrain the stage to a device width in px, or null for full width. */
    setWidth(px) {
      if (px === maxWidth) return;
      maxWidth = px;
      canvas.style.maxWidth = px ? px + 'px' : '';
      canvas.classList.toggle('is-touch', px !== null && px <= 390);
      schedule();
    },
    currentHtml: () => states[variant].html,
    onState(fn) { host.addEventListener('click', e => { if (e.target.closest('[data-seg="state"] button')) fn(); }); },
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); offTheme();
      removeEventListener('resize', onResize);
      document.fonts?.removeEventListener('loadingdone', onResize);
    }
  };
}
