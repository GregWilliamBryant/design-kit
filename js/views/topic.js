/** #/topic/<slug>: the main teaching page. Short line, large live picture, then details. */
import { loadTopics, loadMap, loadJSON, pref } from '../store.js';
import { esc, h, copy } from '../ui.js';
import { icon } from '../icons.js';
import { backBar, wireBack } from '../nav.js';
import { sectionHref } from './reference.js';
import { ITEM_SLUGS, itemPageHref } from '../ref-bible.js';
import { createStage } from '../topic-stage.js';
import { whereItAppears, boardTopic, boardsData, boardHref } from '../topic-boards.js';
import { tokenEditor, proposePanel } from '../topic-tokens.js';
import { fmt, onThemeChange } from '../topic-util.js';

const DEVICES = [['mobile', 'Phone', 390], ['web', 'Web', 768], ['desktop', 'Desktop', null], ['ultrawide', 'Ultrawide', null], ['4k', '4K', null]];
const KNOWN = new Set(['slug', 'title', 'area', 'layer', 'short', 'description', 'rules', 'dont', 'tokens', 'classes', 'mock', 'variants', 'devices', 'boards', 'related', 'bible', 'terms']);

/** The topic plus its place in the map. Board topics exist even without an entry in data/topics. */
async function context(slug) {
  const [topics, map] = await Promise.all([loadTopics(), loadMap()]);
  let topic = Object.hasOwn(topics, slug) ? topics[slug] : null;
  const board = slug?.startsWith('board-') ? slug.slice(6) : null;
  if (board) {
    const meta = (await boardsData()).meta(board);
    if (meta) topic = { slug, title: meta.title, short: 'The whole Canvas board, scaled to fit.', boards: [board], ...topic };
  }
  const area = map.areas.find(a => a.groups.some(g => g.topics.includes(slug))) || map.areas.find(a => a.id === topic?.area);
  const group = area?.groups.find(g => g.topics.includes(slug));
  const siblings = area ? area.groups.flatMap(g => g.topics).filter(s => topics[s] || s.startsWith('board-')) : [];
  return { topics, map, topic, board, area, group, siblings };
}

const titleOf = (slug, topics) => topics[slug]?.title || slug.replace(/^board-/, '').replace(/-/g, ' ');

/* ---------- details ---------- */
const list = (title, items, kind) => items?.length
  ? `<section class="tp-rules tp-rules--${kind}"><h2 class="heading"><span class="tk-status tk-status--${kind === 'do' ? 'success' : 'danger'}">${title}</span></h2><ul>${items.map(i => `<li>${fmt(i)}</li>`).join('')}</ul></section>` : '';

function tokenTarget(name, topics) {
  const rules = [[/^surface-/, 'surfaces'], [/^(text-|on-)/, 'ink'], [/^accent|^focus/, 'ember'], [/^(success|attention|danger|done|neutral)/, 'signal'], [/^signature/, 'signatures'],
    [/^border/, 'lines'], [/^space-/, 'space'], [/^radius-/, 'radius'], [/^size-/, 'sizes'], [/^(shadow|glow|edge)/, 'shadows-glows'], [/^(title|heading|prose|body|control|notice|label|caption|code)/, `type-${name}`], [/^font/, 'type']];
  const slug = rules.find(([re]) => re.test(name))?.[1];
  return slug && topics[slug] ? slug : topics.tokens ? 'tokens' : null;
}

async function tokenChips(el, names, topics, slug) {
  const data = await loadJSON('data/tokens.json').catch(() => null);
  const styles = Object.fromEntries((data?.type?.groups || []).flatMap(g => g.styles).map(s => [s.name, `${s.fontSize} / ${s.lineHeight} · ${s.fontWeight}`]));
  el.innerHTML = names.map(raw => {
    const name = String(raw).trim().replace(/^--/, '').split(/\s+/)[0];
    const to = tokenTarget(name, topics);
    return `<li class="tp-chip"><button type="button" data-token="${esc(name)}" data-tip="Copy token"><span class="tp-chip__sw"></span><span class="tp-chip__name">${esc(raw)}</span><span class="tp-chip__val"></span></button>${to && to !== slug ? `<a href="#/topic/${esc(to)}" aria-label="About ${esc(name)}: ${esc(titleOf(to, topics))}" data-tip="${esc(titleOf(to, topics))}">${icon('next', 16)}</a>` : ''}</li>`;
  }).join('');
  const paint = () => el.querySelectorAll('[data-token]').forEach(b => {
    const name = b.dataset.token, v = getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim();
    const sw = b.querySelector('.tp-chip__sw');
    const isColour = v && CSS.supports('color', v), isShadow = v && !isColour && /shadow|glow|edge-light/.test(name);
    sw.hidden = !(isColour || isShadow);
    if (isColour) sw.style.background = `var(--${name})`;
    if (isShadow) sw.style.boxShadow = `var(--${name})`;
    b.querySelector('.tp-chip__val').textContent = isShadow ? 'shadow' : v || styles[name] || '';
    b.dataset.value = v || styles[name] || '';
  });
  paint();
  el.addEventListener('click', e => { const b = e.target.closest('[data-token]'); if (b) copy(b.dataset.token, `Copied ${b.dataset.token}`); });
  // Values follow the theme and live token edits.
  const off = onThemeChange(paint);
  const mo = new MutationObserver(paint);
  mo.observe(document.head, { childList: true, subtree: true, characterData: true });
  return () => { off(); mo.disconnect(); };
}

/** Indents mock HTML for reading; Copy gives the exact source. */
function pretty(html) {
  const voids = /^<(input|br|img|hr|meta|link|path|circle|rect)\b|\/>$/i;
  let depth = 0;
  return html.trim().replace(/>\s*</g, '>\n<').split('\n').map(line => {
    const closes = /^<\//.test(line);
    if (closes) depth = Math.max(0, depth - 1);
    const out = '  '.repeat(depth) + line;
    const opens = (line.match(/<[a-z][^>]*>/gi) || []).filter(t => !voids.test(t)).length;
    const shut = (line.match(/<\//g) || []).length - (closes ? 1 : 0);
    depth = Math.max(0, depth + opens - shut);
    return out;
  }).join('\n');
}

function deviceTabs(el, devices, stage) {
  const tabs = DEVICES.filter(([k]) => devices?.[k]);
  if (!tabs.length) return;
  el.innerHTML = `<h2 class="hb-h2">On each screen</h2><div class="tk-tabs" role="tablist" aria-label="Screen size">${tabs.map(([k, label]) => `<button type="button" role="tab" class="tk-tab" id="tp-tab-${k}" data-k="${k}">${label}</button>`).join('')}</div><div class="tp-device" role="tabpanel" tabindex="0"></div>`;
  const panel = el.querySelector('.tp-device'), buttons = [...el.querySelectorAll('[role=tab]')];
  const select = (k, apply) => {
    const [, label, width] = tabs.find(t => t[0] === k);
    buttons.forEach(b => { const on = b.dataset.k === k; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'tp-tab-' + k);
    const note = !stage || !apply ? '' : width ? `The picture above is now ${width}px wide.` : 'The picture above uses the full width.';
    panel.innerHTML = `<p class="tp-device__rule">${fmt(devices[k])}</p><p class="tp-device__note">${note} <a class="tk-link" href="#/layouts/${k}">Open the ${esc(label)} layout</a></p>`;
    if (apply) stage?.setWidth(width);
  };
  el.querySelector('[role=tablist]').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) select(b.dataset.k, true); });
  el.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!step) return;
    const i = buttons.indexOf(document.activeElement), next = buttons[(i + step + buttons.length) % buttons.length];
    e.preventDefault(); next.focus(); select(next.dataset.k, true);
  });
  select((tabs.find(t => t[0] === 'desktop') || tabs[0])[0], false);
}

/** Fields outside the schema (history entries, changelog and so on). */
function extra(value) {
  if (Array.isArray(value)) return `<ul class="tp-list">${value.map(v => `<li>${extra(v)}</li>`).join('')}</ul>`;
  if (value && typeof value === 'object') return Object.entries(value).map(([k, v]) => `<div><b>${esc(k)}</b> ${extra(v)}</div>`).join('');
  return fmt(value);
}

function markdown(t, slug, topics) {
  const bullets = a => a.map(x => `- ${x}`).join('\n');
  const root = getComputedStyle(document.documentElement);
  const out = [`# ${t.title}`];
  if (t.short) out.push(t.short);
  if (t.description) out.push(t.description);
  if (t.rules?.length) out.push('## Do', bullets(t.rules));
  if (t.dont?.length) out.push('## Don\'t', bullets(t.dont));
  if (t.mock?.pins?.length) out.push('## Callouts', t.mock.pins.map((p, i) => `${i + 1}. **${p.title}**: ${p.text}`).join('\n'));
  if (t.tokens?.length) out.push('## Tokens', bullets(t.tokens.map(n => { const v = root.getPropertyValue('--' + n).trim(); return v ? `\`${n}\`: ${v}` : `\`${n}\``; })));
  if (t.classes?.length) out.push('## Classes', bullets(t.classes.map(c => `\`${c}\``)));
  if (t.mock?.html) out.push('## Markup', '```html\n' + t.mock.html + '\n```');
  for (const v of t.variants || []) out.push(`### ${v.label}`, ...(v.note ? [v.note] : []), ...(v.html ? ['```html\n' + v.html + '\n```'] : []));
  const dev = DEVICES.filter(([k]) => t.devices?.[k]);
  if (dev.length) out.push('## Screens', bullets(dev.map(([k, label]) => `${label}: ${t.devices[k]}`)));
  for (const [k, v] of Object.entries(t)) if (!KNOWN.has(k)) out.push(`## ${k}`, typeof v === 'string' ? v : '```json\n' + JSON.stringify(v, null, 2) + '\n```');
  if (t.related?.length) out.push('## Related', bullets(t.related.map(s => titleOf(s, topics))));
  out.push(`Toolkit Handbook: ${location.origin}${location.pathname}#/topic/${slug}`);
  return out.join('\n\n') + '\n';
}

async function mount(el, route, ctx) {
  const slug = route.parts[0];
  const cleanups = [];
  let dead = false;
  const cleanup = () => { dead = true; cleanups.splice(0).forEach(f => f()); };
  const add = f => { if (typeof f === 'function') dead ? f() : cleanups.push(f); };
  const { topics, map, topic: t, board, area, group, siblings } = await context(slug);

  if (!t) {
    el.innerHTML = `<div class="hb-page tp-missing"><p class="hb-kicker">Topic</p><h1 class="hb-h1">${slug ? 'This topic is not written yet' : 'Choose a topic'}</h1>
      <p class="hb-lead">${slug ? `There is no topic called <code class="tk-code-inline">${esc(slug)}</code>.` : 'Topics are the pages of the Handbook.'} Browse the Map or search for a word.</p>
      <p class="tp-actions"><a class="tk-button tk-button--primary" href="#/map${area ? '/' + esc(area.id) : ''}">Open the Map</a><a class="tk-button tk-button--secondary" href="#/search${slug ? `?q=${encodeURIComponent(slug.replace(/-/g, ' '))}` : ''}">Search topics</a></p></div>`;
    return cleanup;
  }

  const at = siblings.indexOf(slug);
  const prev = at > 0 ? siblings[at - 1] : null, next = at >= 0 && at < siblings.length - 1 ? siblings[at + 1] : null;
  const related = (t.related || []).filter(s => s !== slug && (topics[s] || s.startsWith('board-')));
  const rich = slug === 'tokens';
  const boardPicture = board || (!t.mock?.html && !rich && t.boards?.[0]);
  const unknown = Object.entries(t).filter(([k]) => !KNOWN.has(k));
  const desc = String(t.description || '').split(/\n{2,}/).filter(Boolean);

  el.innerHTML = `<article class="tp-page">
    ${backBar(`#/map${area ? '/' + esc(area.id) : ''}`)}
    <header><p class="hb-kicker">${esc(t.layer || group?.title || area?.title || 'Topic')}</p>
      <h1 class="hb-h1">${esc(t.title)}</h1>${t.short ? `<p class="tp-short">${fmt(t.short)}</p>` : ''}</header>
    <div data-picture class="tp-picture"></div>
    <div data-devices></div>
    ${desc.length ? `<div class="tp-desc">${desc.map(p => `<p>${fmt(p)}</p>`).join('')}</div>` : ''}
    ${t.rules?.length || t.dont?.length ? `<div class="tp-dos">${list('Do', t.rules, 'do')}${list("Don't", t.dont, 'dont')}</div>` : ''}
    ${unknown.map(([k, v]) => `<section><h2 class="hb-h2">${esc(k[0].toUpperCase() + k.slice(1))}</h2><div>${extra(v)}</div></section>`).join('')}
    ${t.tokens?.length ? '<section><h2 class="hb-h2">Tokens</h2><ul class="tp-chips" data-tokens></ul></section>' : ''}
    ${t.classes?.length ? `<section><h2 class="hb-h2">Class names</h2><ul class="tp-chips">${t.classes.map(c => `<li class="tp-chip"><button type="button" data-class="${esc(c)}" data-tip="Copy class"><span class="tp-chip__name">${esc(c)}</span></button></li>`).join('')}</ul></section>` : ''}
    ${t.mock?.html ? `<section><div class="tp-head"><h2 class="hb-h2">Markup</h2><button type="button" class="tk-button tk-button--secondary tk-button--sm" data-act="markup">Copy markup</button></div><pre class="tk-code-block tp-code" tabindex="0"><code data-code></code></pre></section>` : ''}
    <div data-where></div>
    <div data-propose></div>
    ${related.length ? `<section><h2 class="hb-h2">Related topics</h2><ul class="tp-related">${related.map(s => `<li><a href="#/topic/${esc(s)}"><b>${esc(titleOf(s, topics))}</b><span>${esc(topics[s]?.short || '')}</span></a></li>`).join('')}</ul></section>` : ''}
    ${prev || next ? `<nav class="tp-pager" aria-label="Previous and next in ${esc(area.title)}">${prev ? `<a href="#/topic/${esc(prev)}" rel="prev">${icon('back', 18)}<span><small>Previous</small>${esc(titleOf(prev, topics))}</span></a>` : '<span></span>'}${next ? `<a href="#/topic/${esc(next)}" rel="next"><span><small>Next</small>${esc(titleOf(next, topics))}</span>${icon('next', 18)}</a>` : ''}</nav>` : ''}
    <footer class="tp-actions">
      <a class="tk-button tk-button--secondary" data-act="boards" href="${esc(t.boards?.[0] ? boardHref(t.boards[0], board ? '' : t.terms?.[0]) : '#/landscape')}">Show on Boards</a>
      <a class="tk-button tk-button--secondary" data-act="read" href="#/bible">Read in Reference</a>
      <span class="tp-grow"></span>
      <button type="button" class="tk-button tk-button--ghost" data-act="link">Copy link</button>
      <button type="button" class="tk-button tk-button--primary" data-act="md">Copy as Markdown</button>
    </footer></article>`;

  wireBack(el);
  const q = s => el.querySelector(s);
  const picture = q('[data-picture]');
  let stage = null;
  const showCode = () => { const c = q('[data-code]'); if (c) c.textContent = pretty(stage ? stage.currentHtml() : t.mock.html); };

  if (rich) await tokenEditor(picture);
  else if (boardPicture) {
    try { add(await boardTopic(picture, boardPicture, topics)); }
    catch (err) { console.error(err); picture.innerHTML = `<div class="tk-banner tk-banner--danger">The board ${esc(boardPicture)} did not load.</div>`; }
  } else if (t.mock?.html) {
    stage = createStage(picture, t);
    add(stage.destroy);
    stage.onState(showCode);
  }
  if (dead) return cleanup;
  showCode();
  deviceTabs(q('[data-devices]'), t.devices, stage);
  if (t.tokens?.length) add(await tokenChips(q('[data-tokens]'), t.tokens, topics, slug));
  if (!board) whereItAppears(q('[data-where]'), t).then(add).catch(err => console.error(err));
  if (slug === 'tokens' || slug === 'changelog') proposePanel(q('[data-propose]'), t.title);
  // Vocabulary items share a section, so they link to their own numbered entry.
  const item = ITEM_SLUGS.indexOf(slug);
  if (t.bible) q('[data-act="read"]').href = item >= 0 ? itemPageHref(String(item + 1).padStart(2, '0')) : sectionHref(t.bible);

  el.addEventListener('click', e => {
    const cls = e.target.closest('[data-class]');
    if (cls) return copy(cls.dataset.class, 'Class copied');
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'markup') copy(stage ? stage.currentHtml() : t.mock.html, 'Markup copied');
    else if (act === 'link') copy(location.href, 'Link copied');
    else if (act === 'md') copy(markdown(t, slug, topics), 'Markdown copied');
  });
  return cleanup;
}

async function crumbs(route) {
  const { topic, area } = await context(route.parts[0]);
  return [
    { title: 'Map', href: '#/map' },
    ...(area ? [{ title: area.title, href: `#/map/${area.id}` }] : []),
    { title: topic?.title || 'Topic' }
  ];
}

export default { mount, crumbs };
