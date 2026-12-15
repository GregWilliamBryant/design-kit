/**
 * Search (spec 5.10): client-side index over topics, Bible headings and text, callouts and
 * tokens. A Float Popover under the header search button, plus the #/search?q= page.
 */
import { loadTopics, loadJSON } from '../store.js';
import { esc, h } from '../ui.js';
import { icon } from '../icons.js';
import { loadBible, bibleUnits, sectionHref, parseNum } from '../ref-bible.js';

const GROUPS = ['Topics', 'Bible', 'Callouts', 'Tokens'];
/** Words the spec says never to use (3.0), pointing at the Vocabulary name to use instead. */
const SYNONYMS = {
  card: ['panel'], box: ['panel'], tile: ['panel'], modal: ['dialog'], popup: ['dialog'], 'pop-up': ['dialog'],
  drawer: ['nav-menu', 'dialog'], dropdown: ['popover'], 'dropdown panel': ['popover'], flyout: ['popover'],
  'sidebar menu': ['nav-menu'], 'context menu': ['action-menu'], 'context panel': ['action-menu'],
  picker: ['switcher'], selector: ['switcher'], 'hover card': ['tooltip-and-peek'],
  'notification centre': ['notice-tray'], 'notification center': ['notice-tray'], inbox: ['notice-tray'], sidebar: ['tool-window', 'side-rail']
};
const words = s => (String(s).toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || []).flatMap(w => (w.includes('-') ? [w, ...w.split('-')] : [w]));
const text = v => (Array.isArray(v) ? v.join(' ') : String(v || ''));

/** fields: [[text, weight]]. The first field is the title. */
function entry(group, title, href, snippet, fields) {
  return { group, title, href, snippet, fields: fields.map(([t, w]) => ({ raw: String(t).toLowerCase(), words: [...new Set(words(t))], w })) };
}

function topicForToken(name, topics) {
  const family = /^surface-/.test(name) ? 'surfaces' : /^text-/.test(name) ? 'ink' : /^(accent|on-accent)/.test(name) ? 'ember'
    : /^(success|attention|danger|on-danger|done|neutral)/.test(name) ? 'signal' : /^signature-/.test(name) ? 'signatures' : /^(border|focus)/.test(name) ? 'lines' : 'colour';
  const slug = [family, 'tokens', 'colour'].find(s => topics[s]);
  return slug ? `#/topic/${slug}` : sectionHref('2.3');
}

async function build() {
  const soft = p => p.catch(e => { console.warn('search source missing', e); return null; });
  const [topics, bible, callouts, tokens] = await Promise.all([soft(loadTopics()), soft(loadBible()), soft(loadJSON('data/callouts.json')), soft(loadJSON('data/tokens.json'))]);
  const t = topics || {}, items = [];
  for (const [slug, x] of Object.entries(t)) {
    const body = [x.short, x.description, text(x.rules), text(x.dont), text(x.tokens), text(x.classes), text(x.terms), slug].join(' ');
    items.push(entry('Topics', x.title, `#/topic/${slug}`, x.short || '', [[x.title, 5], [body, 1]]));
  }
  for (const u of bible ? bibleUnits(bible) : []) {
    items.push(entry('Bible', u.title, u.href, u.body.trim(), [[u.title, 3], [u.body, 1]]));
  }
  const seen = new Set();
  for (const screen of callouts || []) {
    for (const s of screen.specs) {
      const key = `${s.term}|${s.why}`;
      if (seen.has(key)) continue;
      seen.add(key);
      let slug = bible?.terms[s.term.toLowerCase()];
      if (!t[slug]) slug = Object.values(t).find(x => (x.terms || []).some(n => n.toLowerCase() === s.term.toLowerCase()))?.slug;
      const where = `${screen.kind.replace('Screen · ', '')} · ${screen.title}`;
      items.push(entry('Callouts', s.term, slug ? `#/topic/${slug}` : sectionHref('4.6'), `${s.why} (${where})`, [[s.term, 3], [`${s.why} ${s.tok} ${s.layer} ${where}`, 1]]));
    }
  }
  for (const k of tokens?.color?.tokens || []) {
    const { dark, light } = k.value;
    const e = entry('Tokens', k.name, topicForToken(k.name, t), `${dark} Night · ${light} Day`, [[k.name, 5], [`${dark} ${light}`, 5], [k.usage, 1]]);
    e.swatch = k.name;
    items.push(e);
  }
  return items;
}

let index;
const getIndex = () => (index ??= build().catch(e => { index = null; throw e; }));

/** One edit apart (insert, delete, change or swap). */
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

function score(item, terms, phrase) {
  let total = 0;
  for (const term of terms) {
    let best = 0;
    for (const f of item.fields) {
      let s = 0;
      if (f.words.includes(term)) s = 1;
      else if (f.words.some(w => w.startsWith(term))) s = 0.7;
      else if (term.length > 2 && /[#-]/.test(term) && f.raw.includes(term)) s = 0.7;
      else if (term.length > 4 && !/\d/.test(term) && f.words.some(w => w.length > 3 && (near(term, w) || near(term, w.slice(0, term.length))))) s = 0.35;
      best = Math.max(best, s * f.w);
    }
    if (!best) return 0;
    total += best;
  }
  const title = item.fields[0].raw;
  if (title === phrase) total += 10;
  else if (title.includes(phrase)) total += 3;
  return total;
}

export async function query(q, perGroup = 5) {
  const phrase = q.trim().toLowerCase();
  const terms = phrase.match(/#?[a-z0-9]+(?:-[a-z0-9]+)*-?/g) || [];
  if (!terms.length) return [];
  const index = await getIndex();
  const hits = index.map(item => ({ item, s: score(item, terms, phrase) })).filter(x => x.s).sort((a, b) => b.s - a.s);
  const singular = phrase.replace(/s$/, '');
  const names = (SYNONYMS[phrase] || SYNONYMS[singular] || []).map(slug => index.find(i => i.group === 'Topics' && i.href === `#/topic/${slug}`)).filter(Boolean)
    .map(i => ({ ...i, snippet: `In Toolkit, say ${i.title}, not “${singular}”. ${i.snippet}` }));
  const groups = GROUPS.map(name => {
    const all = hits.filter(x => x.item.group === name);
    return { name, total: all.length, top: all[0]?.s || 0, items: all.slice(0, perGroup).map(x => x.item) };
  }).filter(g => g.total).sort((a, b) => b.top - a.top);
  return names.length ? [{ name: 'Use this name', total: names.length, items: names }, ...groups] : groups;
}

function snippet(s, q) {
  const term = q.trim().toLowerCase().split(/\s+/)[0] || '';
  const at = s.startsWith('In Toolkit, say') ? 0 : Math.max(0, s.toLowerCase().indexOf(term) - 30);
  return (at ? '…' : '') + s.slice(at, at + 110) + (s.length > at + 110 ? '…' : '');
}

function resultsHtml(groups, q, idPrefix) {
  let n = 0;
  return groups.map(g => `<div role="group" aria-label="${g.name}"><div class="tk-nav-menu__group">${g.name} <span class="hb-mono">${g.total}</span></div>${g.items.map(i => `<a class="ref-hit" role="option" aria-selected="false" id="${idPrefix}-${n++}" href="${esc(i.href)}">${i.swatch ? `<span class="ref-chip" style="background:var(--${esc(i.swatch)})"></span>` : ''}<span class="ref-hit__text"><span class="control">${esc(i.title)}</span><span class="ref-hit__snip">${esc(snippet(i.snippet, q))}</span></span></a>`).join('')}</div>`).join('');
}

/** Wires an input to a listbox: live results, arrows and Enter. */
function combo(input, box, { perGroup, onEmpty, onSubmit, onQuery, idPrefix }) {
  let seq = 0, active = -1;
  const options = () => [...box.querySelectorAll('[role="option"]')];
  const select = i => {
    const list = options();
    active = list.length ? (i + list.length) % list.length : -1;
    list.forEach((o, k) => o.setAttribute('aria-selected', k === active));
    if (active >= 0) { input.setAttribute('aria-activedescendant', list[active].id); list[active].scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const run = async () => {
    const my = ++seq, q = input.value;
    let groups;
    try { groups = await query(q, perGroup); }
    catch (err) { console.error(err); box.innerHTML = '<p class="ref-none">Search could not load its index. Close it and try again.</p>'; return; }
    if (my !== seq) return;
    box.innerHTML = groups.length ? resultsHtml(groups, q, idPrefix) : `<p class="ref-none">${q.trim() ? `Nothing matches “${esc(q.trim())}”. Try a term, a token name or a hex.` : onEmpty}</p>`;
    select(groups.length ? 0 : -1);
    onQuery?.(q);
  };
  input.addEventListener('input', run);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); select(active + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const target = options()[active];
      if (target) target.click(); else onSubmit?.(input.value);
    }
  });
  return run;
}

const field = (idPrefix, value) => `<input class="tk-input ref-search__input" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${idPrefix}-list" aria-label="Search the Handbook" placeholder="Search terms, tokens, hex…" autocomplete="off" spellcheck="false" value="${esc(value)}">`;

let popover = null;

export function openSearch(initial = '') {
  if (popover) { popover.input.focus(); popover.input.select(); return; }
  const opener = document.activeElement;
  const node = h(`<div class="ref-search" data-view="search" role="dialog" aria-label="Search">
<div class="ref-search__top">${field('refpop', initial)}<button type="button" class="tk-button tk-button--ghost tk-button--icon" aria-label="Close search">${icon('close')}</button></div>
<div class="ref-search__list" id="refpop-list" role="listbox" aria-label="Results"></div>
<div class="ref-search__foot"><span><span class="tk-kbd">↑</span> <span class="tk-kbd">↓</span> move</span><span><span class="tk-kbd">Enter</span> open</span><span><span class="tk-kbd">Esc</span> close</span><a class="tk-link ref-search__all" href="#/search">All results</a></div></div>`);
  document.getElementById('overlay').append(node);
  const input = node.querySelector('input'), all = node.querySelector('.ref-search__all');
  const button = document.getElementById('search-btn');
  const place = () => {
    const r = button.getBoundingClientRect(), w = node.offsetWidth;
    node.style.top = `${r.bottom + 6}px`;
    node.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.right - w))}px`;
  };
  const close = (refocus = false) => {
    if (!popover) return;
    popover = null; node.remove();
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', onKey, true);
    removeEventListener('hashchange', onNav); removeEventListener('resize', place);
    if (refocus) opener?.focus?.();
  };
  const outside = e => { if (!node.contains(e.target) && !button.contains(e.target)) close(); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } };
  const onNav = () => close();
  popover = { input };
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('keydown', onKey, true);
  addEventListener('hashchange', onNav); addEventListener('resize', place);
  node.querySelector('button').addEventListener('click', () => close(true));
  // A result that points at the current page does not navigate, so close here too.
  node.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(close, 0); });
  node.addEventListener('focusout', e => { if (e.relatedTarget && !node.contains(e.relatedTarget)) close(); });
  const run = combo(input, node.querySelector('[role="listbox"]'), {
    perGroup: 4, idPrefix: 'refpop', onEmpty: 'Type a term, a token name such as surface-chrome, or a hex.',
    onSubmit: q => { location.hash = `#/search?q=${encodeURIComponent(q)}`; },
    onQuery: q => { all.href = `#/search?q=${encodeURIComponent(q)}`; }
  });
  place(); input.focus(); run();
}

export default {
  async mount(el, route, ctx) {
    const q = route.query.q || '';
    el.style.height = 'auto';
    el.innerHTML = `<div class="hb-page ref-searchpage"><p class="hb-kicker">Handbook</p><h1 class="hb-h1">Search</h1>${field('refpage', q)}<div id="refpage-list" role="listbox" aria-label="Results"></div></div>`;
    const input = el.querySelector('input');
    const run = combo(input, el.querySelector('[role="listbox"]'), {
      perGroup: 30, idPrefix: 'refpage', onEmpty: 'Type a term, a token name or a hex.',
      // Keep the URL shareable without re-rendering the view.
      onQuery: value => { if (location.hash.startsWith('#/search')) history.replaceState(null, '', `#/search${value ? `?q=${encodeURIComponent(value)}` : ''}`); ctx?.status?.(''); }
    });
    await run();
    if (matchMedia('(pointer:fine)').matches) input.focus();
  },
  async crumbs() { return [{ title: 'Search' }]; }
};
