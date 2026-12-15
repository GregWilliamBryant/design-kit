/** Fetches a board, injects its .sheet and marks the clickable things on it. No iframes. */
import { SCREENS, TERMS, VOCAB } from './landscape-data.js';

const cache = new Map();
async function sheetOf(name) {
  if (!cache.has(name)) {
    const r = await fetch(`boards/${name}.html`);
    if (!r.ok) throw new Error(`${r.status} boards/${name}.html`);
    const text = await r.text();
    cache.set(name, text);
  }
  const sheet = new DOMParser().parseFromString(cache.get(name), 'text/html').querySelector('.sheet');
  if (!sheet) { cache.delete(name); throw new Error(`No sheet in boards/${name}.html`); }
  return document.importNode(sheet, true);
}

const text = (el, sel) => el.querySelector(sel)?.textContent.trim() || '';

/** Screen boards: tie each card to its pin, leader line and anchor. */
function wireCallouts(sheet, name, specs, hot) {
  const cards = [...sheet.querySelectorAll('.co')];
  const pins = [...sheet.querySelectorAll('.pin')].filter(p => !p.closest('.co'));
  const lines = [...sheet.querySelectorAll('.ln')];
  const per = cards.length ? lines.length / cards.length : 0; // leader segments come in card order
  const scr = sheet.querySelector('.scr');
  const callouts = cards.map((card, i) => {
    const n = Number(text(card, '.pin'));
    const term = text(card, '.co-term');
    const spec = specs?.[i]?.term === term ? specs[i] : specs?.find(s => s.term === term);
    const anchor = spec && scr?.querySelector(`[data-a="${CSS.escape(spec.a)}"]`);
    return {
      board: name, n, term, slug: TERMS[term] || null, layer: text(card, '.co-layer'), why: text(card, '.co-why'), tok: text(card, '.co-tok'),
      card, pin: pins.find(p => Number(p.textContent) === n) || null, lines: lines.slice(i * per, (i + 1) * per), anchor: anchor || null
    };
  }).sort((a, b) => a.n - b.n);

  for (const c of callouts) {
    const item = { kind: 'callout', board: name, slug: c.slug, term: c.term, callout: c };
    hot(c.card, item, { tab: true, label: `${c.n}. ${c.term}. ${c.why}` });
    if (c.pin) hot(c.pin, item);
    if (c.anchor) hot(c.anchor, item);
    sheet.append(c.card); // Tab order follows pin numbers; cards are absolutely placed.
  }
  return callouts;
}

/** Language and Vocabulary boards: swatches, type samples, buttons, vocabulary cards. */
function wireSamples(sheet, name, hot) {
  const add = (el, slug, term) => hot(el, { kind: 'sample', board: name, slug, term }, { tab: true });

  for (const vc of sheet.querySelectorAll('.vc')) {
    const slug = VOCAB[Number(text(vc, '.num')) - 1];
    if (slug) add(vc, slug, text(vc, '.t'));
  }
  if (name === 'Main') {
    const groups = [['Depth', 'depth-layers'], ['Ember', 'ember'], ['Signal', 'signal'], ['Ink', 'ink'], ['Signatures', 'signatures']];
    for (const sec of sheet.querySelectorAll('.sec')) {
      const slug = groups.find(([word]) => sec.textContent.startsWith(word))?.[1];
      if (!slug) continue;
      for (const el of sec.nextElementSibling?.children || []) add(el, slug, el.querySelector('.n')?.textContent || el.textContent.trim().split(' · ')[0]);
    }
  }
  if (name === 'Type') {
    for (const cls of sheet.querySelectorAll('.mono.muted')) {
      const role = cls.textContent.trim();
      if (!role.startsWith('.')) continue;
      add(cls.parentElement.parentElement, `type-${role.slice(1)}`, role.slice(1));
    }
  }
  if (name === 'Keys') {
    const kinds = [['.tk-button--primary', 'button-primary'], ['.tk-button--secondary', 'button-secondary'], ['.tk-button--danger', 'button-danger'],
      ['.tk-button--ghost:not(.tk-button--icon)', 'button-ghost'], ['.tk-button--icon', 'button-icon'], ['.tk-kbd', 'kbd'], ['.tk-status', 'status-badge'],
      ['.tk-field', 'field-input'], ['.tk-tabs', 'tabs'], ['.tk-banner', 'toast-and-banner'], ['.tk-toast', 'toast-and-banner']];
    for (const [sel, slug] of kinds) for (const el of sheet.querySelectorAll(sel)) {
      // A disabled button sends no click, so its wrapper takes it.
      if (el.disabled) { const wrap = document.createElement('span'); el.replaceWith(wrap); wrap.append(el); el.style.pointerEvents = 'none'; add(wrap, slug); } else add(el, slug);
    }
  }
  if (name === 'Themes') for (const el of sheet.querySelectorAll('.tk-root[data-theme]')) add(el, 'themes', el.querySelector('.kick')?.textContent);
}

/**
 * Loads one board into `body`. `hot(el, item, opts)` registers a hotspot.
 * Returns {sheet, callouts}.
 */
export async function loadBoard(name, body, calloutData, hot) {
  const sheet = await sheetOf(name);
  // Board controls are pictures: keep them out of the Tab order and read-only.
  sheet.querySelectorAll('button,input,select,textarea,a[href],[tabindex]').forEach(el => { el.tabIndex = -1; if ('readOnly' in el) el.readOnly = true; });
  const screen = SCREENS.indexOf(name);
  let callouts = [];
  if (screen >= 0) callouts = wireCallouts(sheet, name, calloutData[screen]?.specs, hot);
  else wireSamples(sheet, name, hot);
  body.replaceChildren(sheet);
  return { sheet, callouts };
}
