/** #/layouts[/<mobile|web|desktop|ultrawide|4k>]: the Screen layout lab. */
import { createShell } from '../layouts-shell.js';
import { DEVICES, BOARDS, CALLOUTS, RULES, SWITCHES } from '../layouts-data.js';
import { go } from '../router.js';
import { esc, h } from '../ui.js';
import { loadText, pref } from '../store.js';

const deviceOf = route => (DEVICES[route.parts[0]] ? route.parts[0] : matchMedia('(max-width:639px)').matches ? 'mobile' : 'desktop');
const MIN = 320, MAX = 3840;
const clampW = v => Math.round(Math.max(MIN, Math.min(MAX, v)));
const heightFor = w => (w < 640 ? 844 : w < 1920 ? 800 : w < 3440 ? 1080 : w < 3840 ? 1440 : 2160);
const toSlider = w => Math.round(1000 * Math.log(w / MIN) / Math.log(MAX / MIN));
const fromSlider = v => clampW(MIN * Math.pow(MAX / MIN, v / 1000));

/** A device frame holding a live shell, scaled to fit its stage. */
function device(stage, { w, h: height, frame, onRegion, onLayout }) {
  const fit = h(`<div class="lay-fit"><div class="lay-device lay-device--${frame}">${frame === 'browser' ? '<div class="lay-browser" aria-hidden="true"><i></i><i></i><i></i><span>buildboard.example</span></div>' : ''}<div class="lay-glass"><div class="lay-scale"></div></div></div></div>`);
  stage.append(fit);
  const dev = fit.firstElementChild, glass = dev.querySelector('.lay-glass'), scaler = dev.querySelector('.lay-scale');
  let actual = false, scale = 1, raf = 0, ready = false;
  // Callout pins step aside while a floating layer is open, so they never cover it.
  const shell = createShell({ width: w, height, onRegion, onLayer: name => fit.classList.toggle('lay-layered', !!name), onRender: () => ready && queue() });
  scaler.append(shell.el);
  function queue() { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); }
  function layout() {
    const [sw, sh] = shell.size;
    const chromeW = dev.offsetWidth - glass.offsetWidth, chromeH = dev.offsetHeight - glass.offsetHeight;
    const availW = stage.clientWidth - chromeW - 32;
    const availH = Math.max(420, Math.min(760, innerHeight - 200)) - chromeH;
    scale = actual ? 1 : Math.min(1, availW / sw, availH / sh);
    glass.style.width = `${sw * scale}px`; glass.style.height = `${sh * scale}px`;
    scaler.style.transform = `scale(${scale})`;
    onLayout?.(scale);
  }
  ready = true;
  let lastWidth = 0;
  const ro = new ResizeObserver(() => { if (stage.clientWidth !== lastWidth) { lastWidth = stage.clientWidth; queue(); } });
  ro.observe(stage);
  addEventListener('resize', queue);
  layout();
  return {
    shell, fit,
    get scale() { return scale; },
    setSize(nw, nh) { shell.setSize(nw, nh); layout(); },
    setActual(v) { actual = v; shell.close(); stage.classList.toggle('lay-actual', v); layout(); },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('resize', queue); shell.destroy(); }
  };
}

function thumb(id) {
  return `<a class="lay-board" href="#/landscape/board/${id}"><div class="lay-thumb" data-board="${id}" aria-hidden="true" inert></div><span class="control">${esc(BOARDS[id])}</span></a>`;
}
async function fillThumbs(root) {
  for (const box of root.querySelectorAll('[data-board]')) {
    try {
      const doc = new DOMParser().parseFromString(await loadText(`boards/${box.dataset.board}.html`), 'text/html');
      const sheet = doc.querySelector('.sheet');
      if (!box.isConnected || !sheet) continue;
      box.append(document.importNode(sheet, true));
      const el = box.firstElementChild;
      el.style.transformOrigin = '0 0';
      el.style.transform = `scale(${box.clientWidth / parseFloat(el.style.width)})`;
      box.style.aspectRatio = `${parseFloat(el.style.width)} / ${parseFloat(el.style.height)}`;
    } catch (err) { console.warn(err); box.textContent = 'Preview not available'; }
  }
}

export default {
  async crumbs(route) {
    return [{ title: 'Screen layouts', href: '#/layouts' }, { title: DEVICES[deviceOf(route)].tab }];
  },
  async mount(el, route, ctx) {
    const id = deviceOf(route), d = DEVICES[id];
    let pinsOn = pref.get('layPins', true);
    const page = h(`<div class="hb-page lay-page">
<p class="hb-kicker">Screen layout lab</p>
<h1 class="hb-h1">${d.tab}</h1>
<nav class="tk-tabs lay-devtabs" aria-label="Devices">${Object.entries(DEVICES).map(([k, v]) => `<a class="tk-tab${k === id ? ' is-active' : ''}" href="#/layouts/${k}"${k === id ? ' aria-current="page"' : ''}>${v.tab}</a>`).join('')}</nav>
<div class="lay-controls" data-lay-keep>
<span class="code-sm muted" id="lay-size">${esc(d.note)}</span><span class="lay-grow"></span>
<button type="button" class="tk-button tk-button--secondary" id="lay-pins" aria-pressed="${pinsOn}"></button>
<button type="button" class="tk-button tk-button--secondary" id="lay-actual" aria-pressed="false">Show actual size</button>
<button type="button" class="tk-button tk-button--ghost" id="lay-jump">Resize it</button>
</div>
<div class="lay-controls lay-try" data-lay-keep role="group" aria-label="Open a layer"><span class="caption muted">Open</span>${[['nav', 'Nav menu'], ['action', 'Action menu'], ['project', 'Switcher'], ['tooltip', 'Tooltip'], ['peek', 'Peek'], ['tray', 'Notice tray'], ['toast', 'Toast']].map(([k, l]) => `<button type="button" class="tk-button tk-button--ghost tk-button--sm" data-open="${k}">${l}</button>`).join('')}</div>
<div class="lay-stage" id="lay-stage"></div>
<p class="body muted lay-intro">The Buildboard example, live. <span id="lay-touchnote"></span> Try the menus, the bell and New build. Click any other part of the app to read about it.</p>
<h2 class="hb-h2">Regions</h2>
<ol class="lay-callouts" id="lay-list"></ol>
<h2 class="hb-h2">Rules</h2>
<ul class="lay-rules">${RULES[id].map(r => `<li class="body">${esc(r)}</li>`).join('')}</ul>
<p><a class="tk-link" href="#/topic/${d.topic}">Read the ${d.tab} topic</a> · <a class="tk-link" href="#/topic/layout-and-touch">Layout and touch</a> · <a class="tk-link" href="#/bible">Style Bible</a></p>
<h2 class="hb-h2">Example screens</h2>
${d.boards.length ? `<div class="lay-boards">${d.boards.map(thumb).join('')}</div>` : '<p class="body muted">No board is drawn for a browser window. Not decided yet.</p>'}
<h2 class="hb-h2" id="lay-resize" tabindex="-1">Resize</h2>
<p class="body muted">Drag the handle, move the slider or pick a width. The one breakpoint in the spec is 640px.</p>
<div class="lay-controls" data-lay-keep>
<input type="range" id="lay-range" min="0" max="1000" step="1" aria-label="Width">
<output class="lay-width" id="lay-w" aria-live="polite"></output>
<span class="lay-presets">${[390, 640, 1280, 1920, 3440, 3840].map(w => `<button type="button" class="tk-button tk-button--ghost tk-button--sm" data-w="${w}">${w}</button>`).join('')}</span>
</div>
<div class="lay-stage lay-stage--resize" id="lay-play"></div>
<div class="lay-switches" id="lay-switches"></div>
<p class="body muted">Not decided yet: tablet, anything between 640 and 1280px, and the exact widths where extra columns and the Inspector switch on. The lab changes composition only at the two example widths, 3440 and 3840.</p>
</div>`);
    el.append(page);
    const $ = s => page.querySelector(s);
    const stage = $('#lay-stage'), list = $('#lay-list');
    let pins = [], main = null;

    const topicOf = region => (CALLOUTS[main.shell.mode].find(c => c[0] === region) || [])[4] || { tabs: 'tabs', bell: 'notice-tray' }[region];
    const hot = (region, on) => main.shell.el.querySelector(`[data-region="${region}"]`)?.classList.toggle('lay-hot', on);

    function drawList() {
      const items = CALLOUTS[main.shell.mode];
      list.innerHTML = items.map(([region, , , term, slug, rule, tok], i) => `<li><a class="lay-callout" href="#/topic/${slug}" data-r="${region}"><span class="lay-num">${i + 1}</span><span><span class="heading">${esc(term)}</span><span class="notice">${esc(rule)}</span><span class="code-sm muted">${esc(tok)}</span></span></a></li>`).join('');
    }
    function drawPins() {
      pins.forEach(p => p.remove()); pins = [];
      if (!pinsOn || !main) return;
      const origin = main.fit.getBoundingClientRect(), placed = [];
      CALLOUTS[main.shell.mode].forEach(([region, fx, fy, term, slug, rule], i) => {
        const node = main.shell.el.querySelector(`[data-region="${region}"]`);
        if (!node) return;
        const r = node.getBoundingClientRect(), shellBox = main.shell.el.getBoundingClientRect();
        let x = Math.min(r.left + r.width * fx, shellBox.right) - origin.left;
        const y = Math.min(r.top + r.height * fy, shellBox.bottom - 6) - origin.top;
        while (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 24)) x += 25;
        placed.push([x, y]);
        const pin = h(`<button type="button" class="lay-pin" data-r="${region}" aria-label="${i + 1}. ${esc(term)}: ${esc(rule)}" data-tip="${esc(term)}">${i + 1}</button>`);
        pin.style.left = `${x}px`; pin.style.top = `${y}px`;
        pin.addEventListener('click', () => go(`#/topic/${slug}`));
        main.fit.append(pin); pins.push(pin);
      });
    }
    let lastMode = null;
    main = device(stage, {
      w: d.w, h: d.h, frame: d.frame,
      onRegion: region => { const slug = topicOf(region); if (slug) go(`#/topic/${slug}`); },
      onLayout: scale => {
        ctx.status(`${d.w} × ${d.h} · ${Math.round(scale * 100)}%`);
        $('#lay-touchnote').textContent = scale < 1 ? `Shown at ${Math.round(scale * 100)}% of true size.` : 'Shown at true size.';
        queueMicrotask(() => { if (!main) return; if (main.shell.mode !== lastMode) { lastMode = main.shell.mode; drawList(); } drawPins(); });
      }
    });
    drawList(); lastMode = main.shell.mode; drawPins();
    document.fonts?.ready.then(() => page.isConnected && drawPins());

    for (const type of ['pointerover', 'focusin', 'pointerout', 'focusout']) {
      page.addEventListener(type, e => { const t = e.target.closest('.lay-pin, .lay-callout'); if (t) hot(t.dataset.r, type === 'pointerover' || type === 'focusin'); });
    }
    const pinsBtn = $('#lay-pins');
    const pinsLabel = () => { pinsBtn.textContent = pinsOn ? 'Hide callouts' : 'Show callouts'; pinsBtn.setAttribute('aria-pressed', pinsOn); };
    pinsLabel();
    pinsBtn.addEventListener('click', () => { pinsOn = !pinsOn; pref.set('layPins', pinsOn); pinsLabel(); drawPins(); });
    const actualBtn = $('#lay-actual');
    actualBtn.addEventListener('click', () => {
      const v = actualBtn.getAttribute('aria-pressed') !== 'true';
      actualBtn.setAttribute('aria-pressed', v); actualBtn.textContent = v ? 'Scale to fit' : 'Show actual size';
      main.setActual(v); drawPins();
    });
    $('.lay-try').addEventListener('click', e => {
      const b = e.target.closest('[data-open]'); if (!b) return;
      let name = b.dataset.open;
      if (main.shell.mode === 'touch' && (name === 'tooltip' || name === 'peek')) name = 'inspector';
      const trigger = name === 'tooltip' || name === 'peek' ? main.shell.el.querySelector('[data-peek="Insights"]') : null;
      main.shell.open(name, { trigger, keyboard: e.detail === 0 });
      stage.scrollIntoView({ block: 'nearest' });
    });
    $('#lay-jump').addEventListener('click', () => { const t = $('#lay-resize'); t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true }); });

    /* ---------- Resize playground ---------- */
    const range = $('#lay-range'), out = $('#lay-w'), switches = $('#lay-switches');
    let width = d.w, play = null;
    const handle = h(`<button type="button" class="lay-handle" role="slider" aria-label="Drag to change width" aria-valuemin="${MIN}" aria-valuemax="${MAX}"><span></span></button>`);
    function report(scale) {
      out.textContent = `${width}px · ${Math.round(scale * 100)}%`;
      switches.innerHTML = SWITCHES.map(([label, on]) => `<div class="lay-switch"><span class="tk-status tk-status--${on(width) ? 'success' : 'neutral'}">${on(width) ? 'On' : 'Off'}</span><span class="notice">${esc(label)}</span></div>`).join('')
        + (width >= 640 && width < 1280 ? '<div class="lay-switch"><span class="tk-status tk-status--attention">Open</span><span class="notice">Not decided yet: no rule between 640 and 1280px. The shell is shown unchanged and gets tight.</span></div>' : '');
    }
    play = device($('#lay-play'), { w: width, h: heightFor(width), frame: 'resize', onRegion: region => { const c = CALLOUTS[play.shell.mode].find(x => x[0] === region); if (c) go(`#/topic/${c[4]}`); }, onLayout: report });
    play.fit.firstElementChild.append(handle);
    function setWidth(w) {
      width = clampW(w);
      range.value = toSlider(width);
      handle.setAttribute('aria-valuenow', width); handle.setAttribute('aria-valuetext', `${width} pixels`);
      play.setSize(width, heightFor(width));
    }
    setWidth(width);
    range.addEventListener('input', () => setWidth(fromSlider(+range.value)));
    $('.lay-presets').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) setWidth(+b.dataset.w); });
    let lastX = null;
    handle.addEventListener('pointerdown', e => { lastX = e.clientX; handle.setPointerCapture(e.pointerId); e.preventDefault(); });
    handle.addEventListener('pointermove', e => {
      if (lastX === null) return;
      const dx = e.clientX - lastX; if (!dx) return;
      lastX = e.clientX;
      // Deltas are divided by the current scale, so the handle tracks the pointer while the frame still grows.
      setWidth(width + dx / play.scale);
    });
    for (const t of ['pointerup', 'pointercancel']) handle.addEventListener(t, () => { lastX = null; });
    handle.addEventListener('keydown', e => {
      const step = e.shiftKey ? 100 : 10;
      const next = { ArrowLeft: width - step, ArrowDown: width - step, ArrowRight: width + step, ArrowUp: width + step, Home: MIN, End: MAX }[e.key];
      if (next === undefined) return;
      e.preventDefault(); setWidth(next);
    });

    fillThumbs(page);
    return () => { main.destroy(); play.destroy(); main = null; };
  }
};
