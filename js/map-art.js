/**
 * The large live picture on each overview card: real tk-* classes and tokens at a fixed design size,
 * which the map scales to fill the card. Decorative and inert; the card's title and links carry the meaning.
 * Design widths match the on-screen card at 1440x900, so text stays close to its true size there.
 */
import { loadJSON, loadText } from './store.js';
import { icon } from './icons.js';

const kbd = k => `<span class="tk-kbd">${k}</span>`;
const status = (tone, word) => `<span class="tk-status tk-status--${tone}">${word}</span>`;
const lines = n => '<i class="map-art-line"></i>'.repeat(n);

/** Void outermost to Float nearest: each layer sits inside the one behind it. */
const depth = [['Void', 'sunken'], ['Deck', 'chrome'], ['Floor', 'base'], ['Lift', 'raised']]
  .reduceRight((inner, [name, token]) => `<div class="map-art-layer map-art-layer--${token}"><b>${name}</b>${inner}</div>`,
    '<div class="map-art-layer map-art-layer--float"><b>Float</b></div>');
const swatches = ['accent', 'success-fg', 'attention-fg', 'danger-fg', 'signature-blue', 'signature-teal', 'signature-mauve', 'signature-pink']
  .map(t => `<i style="background:var(--${t})"></i>`).join('');

const frame = (name, w, h, cls, body) => `<figure class="map-art-device map-art-device--${cls}"><div style="width:${w}px;height:${h}px">${body}</div><figcaption>${name}</figcaption></figure>`;
const col = (n = 3) => `<span class="map-art-col">${lines(n)}</span>`;

const pin = (n, x, y) => `<span class="map-art-pin" style="left:${x}px;top:${y}px">${n}</span>`;

const ART = {
  foundations: { w: 368, h: 312, html: `${depth}
<div class="map-art-swatches">${swatches}</div>
<div class="map-art-type"><span class="map-art-aa">Aa</span><div><span class="map-art-type-title">Page title</span><span class="map-art-type-body">Body text reads calmly.</span><span class="map-art-type-code">code 0123456789</span></div></div>` },

  buttons: { w: 264, h: 156, html: `<div class="map-art-keys">
<div><span class="tk-button tk-button--primary">Save changes</span><span class="tk-button tk-button--secondary">Cancel</span></div>
<div><span class="tk-button tk-button--danger">Delete</span><span class="tk-button tk-button--ghost">Skip</span><span class="tk-button tk-button--secondary tk-button--icon">${icon('plus')}</span></div>
<div class="map-art-kbds">${kbd('Ctrl')}${kbd('K')}<span>Search</span>${kbd('Esc')}<span>Close</span></div></div>` },

  content: { w: 272, h: 252, html: `<div class="tk-panel map-art-panel">
<div class="tk-tabs"><span class="tk-tab is-active">Builds</span><span class="tk-tab">Branches</span><span class="tk-tab">Logs</span></div>
<span class="tk-input map-art-input">Filter builds</span>
<div class="tk-row is-selected">Release 4.2${status('success', 'Passed')}</div>
<div class="tk-row">Nightly${status('attention', 'Waiting')}</div>
<div class="tk-row">Docs site${status('danger', 'Failed')}</div></div>` },

  regions: { w: 300, h: 164, html: `<div class="tk-app-shell map-art-shell">
<div class="tk-title-bar"><span class="tk-app-mark" style="background:var(--signature-mauve)">H</span><b>Title bar</b></div>
<div class="tk-toolbar"><b>Toolbar</b><span class="tk-toolbar__spacer"></span><i class="map-art-chip"></i><i class="map-art-chip map-art-chip--primary"></i></div>
<div class="tk-side-rail"><i class="map-art-chip is-active"></i><i class="map-art-chip"></i><i class="map-art-chip"></i></div>
<div class="tk-tool-window"><b>Tool window</b>${lines(3)}</div>
<div class="tk-canvas"><b>Canvas</b><div class="tk-panel">${lines(2)}</div></div>
<div class="tk-status-bar"><span>Status bar</span></div></div>` },

  floating: { w: 304, h: 176, html: `<div class="map-art-menus">
<div class="tk-nav-menu"><div class="tk-nav-menu__group">Nav menu: places</div>
<div class="tk-nav-item is-current">${icon('boards', 18)}Projects</div>
<div class="tk-nav-item">${icon('book', 18)}Library</div>
<div class="tk-nav-item">${icon('learn', 18)}Learn</div></div>
<div class="tk-action-menu"><div class="tk-action-menu__title">Action menu: do</div>
<div class="tk-action-item">Rename${kbd('F2')}</div>
<div class="tk-action-item">Copy${kbd('Ctrl C')}</div>
<div class="tk-action-sep"></div>
<div class="tk-action-item tk-action-item--danger">Delete${kbd('Del')}</div></div></div>` },

  // Frames share one scale: 1px here is 24 screen pixels.
  layouts: { w: 260, h: 204, html: `<div class="map-art-devices">
${frame('4K', 160, 90, '4k', col(3) + col(4) + col(2) + col(3))}
${frame('Desktop', 80, 45, 'desktop', col(2) + col(2))}
${frame('Ultrawide', 143, 60, 'ultrawide', col(3) + col(4) + col(2) + col(3))}
${frame('Phone', 16, 35, 'phone', col(3))}</div>` },

  start: { w: 284, h: 166, html: `<div class="map-art-screen">
<div class="map-art-screen-bar"><span class="tk-app-mark" style="background:var(--signature-mauve)">H</span><b>Toolkit</b></div>
<div class="map-art-screen-body"><div class="map-art-screen-side"><div class="tk-row is-selected">Builds</div><div class="tk-row">Logs</div></div>
<div class="map-art-screen-main">${lines(2)}<div><span class="tk-button tk-button--primary">Run build</span>${status('success', 'Passed')}</div></div></div>
${pin(1, 92, 6)}${pin(2, 74, 44)}${pin(3, 82, 122)}${pin(4, 254, 84)}</div>` }
};

/** Boards shown on the Boards card, one justified row per line. */
const ROWS = [['Main', 'Keys', 'VocabAppRegions'], ['Desk1080Workspace', 'Ultrawide'], ['Phone1Builds', 'Phone2Detail', 'Desk1080Layers', 'UHD4KOverview']];
const BW = 368, BG = 6;

/** The real boards as thumbnails: fills `art` and records its design size in dataset. */
async function mountBoards(art) {
  const meta = (await loadJSON('data/canvas.json')).boards;
  let y = 0;
  for (const row of ROWS) {
    const boards = row.map(id => ({ id, ...meta[`${id}.dc.html`] })).filter(b => b.w);
    const h = (BW - BG * (boards.length - 1)) / boards.reduce((s, b) => s + b.w / b.h, 0);
    let x = 0;
    for (const b of boards) {
      const thumb = document.createElement('div');
      thumb.className = 'map-art-thumb';
      thumb.style.cssText = `left:${x}px;top:${y}px;width:${h * b.w / b.h}px;height:${h}px`;
      art.append(thumb);
      x += h * b.w / b.h + BG;
      loadText(`boards/${b.id}.html`).then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        doc.querySelectorAll('script,link,style').forEach(n => n.remove());
        thumb.innerHTML = doc.body.innerHTML;
        thumb.querySelectorAll('[id]').forEach(n => { if (!n.closest('svg')) n.removeAttribute('id'); });
        const sheet = thumb.firstElementChild;
        if (sheet) sheet.style.transform = `scale(${h / b.h})`;
      }).catch(() => {});
    }
    y += h + BG;
  }
  art.dataset.w = BW;
  art.dataset.h = y - BG;
  art.style.cssText = `width:${BW}px;height:${y - BG}px`;
}

/** Fill one card's picture box. Resolves once the design size is known. */
export async function mountArt(box, areaId) {
  const art = document.createElement('div');
  art.className = `map-art map-art--${areaId} tk-root`;
  box.append(art);
  if (areaId === 'boards') return mountBoards(art).catch(() => {});
  const a = ART[areaId];
  if (!a) return;
  Object.assign(art.dataset, { w: a.w, h: a.h });
  art.style.cssText = `width:${a.w}px;height:${a.h}px`;
  art.innerHTML = a.html;
}

/**
 * Size one far card: the picture comes first and takes the width, topic names get what is left.
 * All measurements are in layout pixels, so the map's zoom does not disturb them.
 */
export function fitCard(far) {
  const box = far.querySelector('.map-far-art'), art = box.firstElementChild, names = far.querySelector('.map-far-groups');
  if (!art?.dataset.w || !far.clientHeight) return;
  // The topic count goes rather than pushing a long area name's card onto a second line.
  const name = far.querySelector('.map-far-title>span'), count = far.querySelector('.map-far-title>small');
  count.hidden = false;
  count.hidden = count.offsetTop > name.offsetTop + name.offsetHeight / 2;
  const w = +art.dataset.w, h = +art.dataset.h, bw = box.clientWidth;
  const css = getComputedStyle(far), gap = parseFloat(css.rowGap) || 0;
  const free = far.clientHeight - parseFloat(css.paddingBottom) - box.offsetTop;
  const line = parseFloat(getComputedStyle(names).lineHeight) || 0;
  const natural = h * bw / w;
  // Two lines of names are kept only when the picture can spare them and stay nearly full size.
  const spare = free - gap - 2 * line >= natural * 0.82 ? 2 * line + gap : 0;
  const bh = Math.max(0, Math.min(natural, free - spare));
  box.style.height = `${bh}px`;
  const s = Math.min(bw / w, bh / h);
  art.style.transform = `translate(${(bw - w * s) / 2}px,${(bh - h * s) / 2}px) scale(${s})`;
  // A name is shown whole or not at all, so nothing is sliced by the card's edge.
  for (const a of names.children) a.style.visibility = a.offsetTop + a.offsetHeight <= names.clientHeight ? '' : 'hidden';
}
