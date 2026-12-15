/**
 * The Reference face (spec 5.9): Bible home, pages, "On this page" outline, and the compact
 * section pane used by Both mode.
 */
import { loadTopics, loadJSON, pref } from '../store.js';
import { esc, copy } from '../ui.js';
import { render, inline, slugify, codeBlock, openFence, closesFence, plain } from '../md.js';
import { PAGES, ITEM_SLUGS, BIBLE_URL, loadBible, pageBySlug, pageForNum, parseNum, anchorFor, sectionHref, itemPageHref } from '../ref-bible.js';
import { diagramFor } from '../ref-diagrams.js';

export { sectionHref };

/** Preferred topic when several share a section (spec 6.1). */
const PREFERRED = { '1.4': 'history', '2.2': 'themes', '2.3': 'colour', '2.4': 'type', '2.5': 'space', '2.6': 'shadows-glows', '2.7': 'keys-and-signals', '2.8': 'states-and-focus', '2.9': 'layout-and-touch', '2.10': 'floating-layers', '2.11': 'writing', '2.12': 'icons', '2.13': 'do-and-dont' };

/** Topics and tokens are extras: the Reference still works without them. */
async function loadAll() {
  const [bible, topics, tokens] = await Promise.all([
    loadBible(),
    loadTopics().catch(() => ({})),
    loadJSON('data/tokens.json').then(t => new Set(t.color.tokens.map(x => x.name))).catch(() => new Set())
  ]);
  return { bible, topics, tokens };
}

/* ---------- topics ---------- */

function topicsFor(topics, num) {
  const list = Object.values(topics).filter(t => { const p = parseNum(t.bible); return p.num === num; });
  return list.sort((a, b) => (b.slug === PREFERRED[num]) - (a.slug === PREFERRED[num]));
}

function exploreLinks(list) {
  if (!list.length) return '';
  const a = t => `<a class="ref-explore" href="#/topic/${esc(encodeURIComponent(t.slug))}">${esc(t.title)}</a>`;
  return `<p class="ref-explorebar"><span class="ref-explorebar__label">Explore</span>${list.map(a).join('')}</p>`;
}

export async function topicForRoute(route) {
  if (route?.name !== 'bible') return null;
  const [slug, anchor = ''] = route.parts;
  const topics = await loadTopics().catch(() => ({}));
  const pick = num => (topics[PREFERRED[num]] ? PREFERRED[num] : topicsFor(topics, num)[0]?.slug) || null;
  const a = parseNum(anchor);
  if (a.item) {
    const s = ITEM_SLUGS[+a.item - 1];
    return topics[s] ? s : pick('3.1');
  }
  if (/^\d+\.\d+$/.test(a.num || '')) return pick(a.num);
  if (slug === 'vocabulary') return topics.depth ? 'depth' : pick('3.1');
  for (const num of pageBySlug(slug)?.nums || []) { const t = pick(num); if (t) return t; }
  return null;
}

/* ---------- rendering ---------- */

function mdOptions({ topics, tokens }, { prefix = '', pageSlug, outline, ids = new Map() }) {
  const chip = c => {
    if (/^#[0-9a-f]{6}$/i.test(c)) return `<code class="tk-code-inline ref-swatched"><span class="ref-chip" style="background:${c}"></span>${c}</code>`;
    if (tokens.has(c)) return `<code class="tk-code-inline ref-swatched"><span class="ref-chip" style="background:var(--${c})"></span>${c}</code>`;
  };
  const opts = {
    trusted: true,
    code: chip,
    heading(level, text) {
      const sec = text.match(/^(\d+\.\d+)\s/), app = text.match(/^APPENDIX ([A-G])/), item = text.match(/^(\d\d)\.\s/);
      let id = sec ? anchorFor(sec[1]) : app ? 'app-' + app[1].toLowerCase() : item ? `item-${item[1]}` : slugify(text);
      const n = (ids.get(id) || 0) + 1; ids.set(id, n);
      if (n > 1) id += '-' + n;
      if (outline && level >= 2 && level <= 4) outline.push({ id, level, title: plain(text).replace(/\s*\(.*\)$/, '') });
      let extra = '';
      if (sec) extra = exploreLinks(topicsFor(topics, sec[1]));
      else if (item) extra = exploreLinks([topics[ITEM_SLUGS[+item[1] - 1]]].filter(Boolean));
      else if (app) extra = exploreLinks(topicsFor(topics, 'app-' + app[1].toLowerCase()));
      return { id: prefix + id, extra };
    }
  };
  if (pageSlug === 'topic-map') {
    opts.cell = c => topics[c] ? `<a class="tk-link code-sm" href="#/topic/${c}">${c}</a>` : undefined;
  }
  return opts;
}

/** Vocabulary items are shown as short line, large mock, then details (spec 3). */
function renderItem(lines, opts) {
  const head = lines[0].replace(/^###\s+/, ''), fields = {};
  let mock = null, mark = null;
  for (const line of lines.slice(1)) {
    if (mark) { if (closesFence(line, mark)) mark = null; else mock.push(line); continue; }
    const f = openFence(line);
    if (f) { mark = f[1]; mock = []; continue; }
    const m = line.match(/^- \*\*(Short line|Description|Tokens):\*\*\s*(.*)$/);
    if (m) fields[m[1]] = m[2];
  }
  if (!mock || !fields['Short line']) return render(lines, opts);
  const { id, extra } = opts.heading(3, head);
  return `<section class="ref-item"><div class="ref-heading"><h3 id="${esc(id)}">${inline(head, opts)}</h3>${extra}</div>
<p class="ref-short">${inline(fields['Short line'], opts)}</p>${codeBlock(mock.join('\n'), 'html', opts)}
<p>${inline(fields.Description || '', opts)}</p><p class="ref-tokens"><span>Tokens</span> ${inline(fields.Tokens || '', opts)}</p></section>`;
}

/** One "## x.y" section: heading, lead diagram, then the text. */
function renderSectionBody(section, data, opts, { hideTitle = false } = {}) {
  let lines = section.lines;
  const headAt = lines.findIndex(l => /^## (\d+\.\d+|APPENDIX)/.test(l));
  // Drop "# PART" titles and rules: the page header says where you are.
  const clean = list => list.filter(l => !/^# (PART|APPENDICES)/.test(l) && !/^-{3,}\s*$/.test(l));
  const before = headAt < 0 ? [] : clean(lines.slice(0, headAt));
  lines = headAt < 0 ? clean(lines).filter(l => !/^# /.test(l)) : lines.slice(headAt);
  let html = before.some(l => l.trim()) ? render(before, opts) : '';
  if (headAt >= 0) {
    if (hideTitle) html += opts.heading(2, lines[0].slice(3)).extra;
    else html += render([lines[0]], opts);
    lines = lines.slice(1);
  }
  html += diagramFor(section);
  if (section.num === '3.1' || section.num === '3.2' || section.num === '3.3') {
    const starts = lines.map((l, i) => (/^### \d\d\./.test(l) ? i : -1)).filter(i => i >= 0);
    html += render(lines.slice(0, starts[0] ?? lines.length), opts);
    html += starts.map((s, i) => renderItem(lines.slice(s, starts[i + 1] ?? lines.length), opts)).join('\n');
  } else html += render(lines, opts);
  return html;
}

const pageTitle = p => p.sections.length === 1 && p.sections[0].num && !p.sections[0].num.startsWith('app-')
  ? `${p.sections[0].num} ${p.title}` : p.title;

function prevNext(slug) {
  const i = PAGES.findIndex(p => p.slug === slug);
  const link = (p, cls, label) => p ? `<a class="ref-pn ${cls}" href="#/bible/${p.slug}"><span class="caption">${label}</span><span class="control">${esc(p.title)}</span></a>` : '<span></span>';
  return `<nav class="ref-prevnext" aria-label="Previous and next page">${link(PAGES[i - 1], 'ref-pn--prev', 'Previous')}${link(PAGES[i + 1], 'ref-pn--next', 'Next')}</nav>`;
}

const download = `<a class="tk-button tk-button--secondary" href="${BIBLE_URL}" download="bible.md">Download bible.md</a>`;

function pageHtml(data, p) {
  const outline = [];
  const opts = mdOptions(data, { pageSlug: p.slug, outline });
  const single = p.sections.length === 1 && p.sections[0].num;
  const body = p.sections.map(s => renderSectionBody(s, data, opts, { hideTitle: single })).join('\n');
  const nav = outline.filter(o => !(single && o.level === 2));
  const links = nav.map(o => `<li class="ref-o${o.level}"><a href="#/bible/${p.slug}/${o.id}" data-anchor="${esc(o.id)}">${esc(o.title)}</a></li>`).join('');
  return `<div class="hb-page ref-wrap${nav.length ? ' has-outline' : ''}"><div class="ref-grid">
<article class="ref-doc"><header class="ref-head"><p class="hb-kicker">${esc(p.group)}</p><h1 class="hb-h1">${esc(pageTitle(p))}</h1>
<div class="rowf ref-actions"><button type="button" class="tk-button tk-button--primary" data-copy-md="${p.slug}">Copy as Markdown</button>${download}</div></header>
${nav.length ? `<details class="ref-outline-inline"><summary class="control">On this page</summary><ul>${links}</ul></details>` : ''}
<div class="ref-prose">${body}</div>${prevNext(p.slug)}</article>
${nav.length ? `<nav class="ref-outline" aria-label="On this page"><p class="caption">On this page</p><ul>${links}</ul></nav>` : ''}
</div></div>`;
}

const GROUPS = [...new Set(PAGES.map(p => p.group))];

function homeHtml(data, missing) {
  const { bible } = data;
  const principles = bible.sections.find(s => s.num === '2.1');
  const opts = mdOptions(data, { prefix: 'home-' });
  const contents = GROUPS.map(g => `<h2 class="hb-h2">${esc(g)}</h2><div class="ref-contents">${PAGES.filter(p => p.group === g).map(p => `<a class="tk-panel ref-card" href="#/bible/${p.slug}"><span class="heading">${esc(p.title)}</span><span class="notice">${esc(p.blurb)}</span>${p.nums[0] && !p.nums[0].startsWith('app') ? `<span class="code-sm">${p.nums.length > 1 ? `${p.nums[0]} to ${p.nums.at(-1)}` : p.nums[0]}</span>` : ''}</a>`).join('')}</div>`).join('');
  return `<div class="hb-page ref-wrap"><article class="ref-doc ref-doc--home">
${missing ? `<div class="tk-banner tk-banner--attention">There is no page called “${esc(missing)}”. Pick one below.</div>` : ''}
<p class="hb-kicker">Reference</p><h1 class="hb-h1">Style Bible</h1>
<p class="hb-lead">The written guide to Toolkit: Night first, warm, precise. Read it, copy it, or hand it to an agent.</p>
<section class="tk-panel ref-agents" aria-labelledby="ref-agents-h"><h2 class="title" id="ref-agents-h">For agents</h2>
<p class="body">Start with <a class="tk-link" href="${sectionHref('0.1')}">Part 0.1</a>, <a class="tk-link" href="${sectionHref('2.1')}">2</a> and <a class="tk-link" href="${sectionHref('3.0')}">3</a>. When building an app, use tokens only, use Vocabulary names, run the <a class="tk-link" href="${sectionHref('7.3')}">Part 7.3 checklist</a>.</p>
<pre class="tk-code-block ref-pre ref-pre--wrap" tabindex="0"><code>${esc(bible.prompt)}</code></pre>
<div class="rowf"><button type="button" class="tk-button tk-button--primary" data-copy-prompt>Copy the prompt</button>${download}</div></section>
<h2 class="hb-h2">Five rules of the look, and more</h2><div class="ref-prose">${principles ? render(principles.lines.slice(1).filter(l => !/^# /.test(l)), opts) : ''}</div>
${contents}</article></div>`;
}

/* ---------- behaviour ---------- */

/** Delegated clicks for copy, tabs and in-page links. Safe to call once per container. */
function bind(root) {
  root.addEventListener('click', async e => {
    const t = e.target.closest('[data-copy-code],[data-tab],[data-copy-md],[data-copy-prompt],a');
    if (!t || !root.contains(t)) return;
    if (t.matches('[data-copy-code]')) copy(t.closest('.ref-code').querySelector('pre code').textContent, 'Code copied');
    else if (t.matches('[data-tab]')) {
      const fig = t.closest('.ref-code');
      fig.querySelectorAll('[data-tab]').forEach(b => { const on = b === t; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
      fig.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== t.dataset.tab; });
    } else if (t.matches('[data-copy-md]')) copy((await loadBible()).pages[t.dataset.copyMd].md, 'Page copied as Markdown');
    else if (t.matches('[data-copy-prompt]')) copy((await loadBible()).prompt, 'Prompt copied');
    else if (t.getAttribute('href') === '#') e.preventDefault(); // placeholder links inside mocks
    else if (t.getAttribute('href') === location.hash && t.dataset.anchor) { e.preventDefault(); scrollToId(t.dataset.anchor); }
  });
}

function scrollToId(id) {
  const main = document.getElementById('main'), target = main.querySelector('#' + CSS.escape(id));
  if (target) main.scrollTop += target.getBoundingClientRect().top - main.getBoundingClientRect().top - 12;
}

export default {
  async mount(el, route, ctx) {
    const data = await loadAll();
    let [slug, anchor] = route.parts;
    // Accept a section number as the page, e.g. #/bible/2.7.
    if (slug && !data.bible.pages[slug] && /^\d+\.\d+$/.test(slug) && pageForNum(slug)) { anchor ??= anchorFor(slug); slug = pageForNum(slug).slug; }
    if (anchor && /^\d+\.\d+$/.test(anchor)) anchor = anchorFor(anchor);
    const p = slug ? data.bible.pages[slug] : null;
    el.style.height = 'auto';
    el.innerHTML = p ? pageHtml(data, p) : homeHtml(data, slug);
    bind(el);

    const main = document.getElementById('main');
    let alive = true, frame = 0;
    const mark = () => {
      frame = 0;
      const limit = main.getBoundingClientRect().top + 96;
      let current = null;
      for (const h of el.querySelectorAll('.ref-prose h2[id],.ref-prose h3[id],.ref-prose h4[id]')) {
        if (h.getBoundingClientRect().top > limit) break;
        current = h.id;
      }
      current ??= el.querySelector('.ref-outline a')?.dataset.anchor;
      el.querySelectorAll('.ref-outline a').forEach(a => a.toggleAttribute('aria-current', a.dataset.anchor === current));
    };
    const onScroll = () => { frame ||= requestAnimationFrame(mark); };
    // Print in Day theme, then restore.
    let theme = null;
    const before = () => { theme = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'light'; };
    const after = () => { if (theme) document.documentElement.dataset.theme = theme; theme = null; };
    main.addEventListener('scroll', onScroll, { passive: true });
    addEventListener('beforeprint', before); addEventListener('afterprint', after);
    if (anchor) {
      scrollToId(anchor);
      // Font loading shifts the layout: settle again once.
      document.fonts.ready.then(() => { if (alive) scrollToId(anchor); });
    }
    mark();
    ctx?.status?.(p ? `${p.sections.length} ${p.sections.length === 1 ? 'section' : 'sections'}` : `${PAGES.length} pages`);

    return () => {
      alive = false; cancelAnimationFrame(frame); after();
      main.removeEventListener('scroll', onScroll);
      removeEventListener('beforeprint', before); removeEventListener('afterprint', after);
    };
  },
  async crumbs(route) {
    const p = pageBySlug(route.parts[0]) || (route.parts[0] && pageForNum(route.parts[0]));
    return p ? [{ title: 'Reference', href: '#/bible' }, { title: p.title }] : [{ title: 'Reference' }];
  }
};

/* ---------- Both mode pane ---------- */

const contentsList = () => `<p class="hb-kicker">Reference</p><h2 class="title">Contents</h2>${GROUPS.map(g => `<h3 class="caption ref-pane-group">${esc(g)}</h3>${PAGES.filter(p => p.group === g).map(p => `<a class="tk-row ref-pane-row" href="#/bible/${p.slug}">${esc(p.title)}</a>`).join('')}`).join('')}`;

/** Compact section for the side pane. num null shows the contents list. */
export async function renderSection(el, value) {
  const seq = el.refSeq = (el.refSeq || 0) + 1;
  if (!el.refBound) { el.refBound = true; bind(el); }
  let data;
  try { data = await loadAll(); }
  catch (err) {
    if (seq === el.refSeq) el.innerHTML = `<div class="tk-banner tk-banner--danger">The Bible did not load: ${esc(err.message)}</div>`;
    return;
  }
  if (seq !== el.refSeq) return;
  const { num, item } = parseNum(value);
  const wanted = item ? '3.1' : num;
  const p = wanted && pageForNum(wanted);
  const section = p && data.bible.sections.find(s => s.num === wanted);
  if (!wanted || !p) {
    el.innerHTML = `<div class="ref-pane">${wanted ? `<div class="tk-banner tk-banner--attention">The Bible has no section ${esc(value)}.</div>` : ''}${contentsList()}</div>`;
    return;
  }
  const opts = mdOptions(data, { prefix: 'pane-', pageSlug: p.slug });
  const shown = section ? [section] : data.bible.pages[p.slug]?.sections.slice(0, 1) || [];
  const title = section ? `${section.num.startsWith('app-') ? '' : section.num + ' '}${section.title.replace(/\s*\(board:.*\)$/, '')}` : p.title;
  const head = section ? opts.heading(2, section.lines.find(l => l.startsWith('## '))?.slice(3) || title).extra : '';
  const bodies = shown.map(s => {
    const at = s.lines.findIndex(l => l.startsWith('## '));
    return renderSectionBody({ ...s, lines: at < 0 ? s.lines : s.lines.slice(at + 1) }, data, opts);
  }).join('');
  el.innerHTML = `<div class="ref-pane"><p class="hb-kicker">Reference · ${esc(p.title)}</p><h2 class="title">${esc(title)}</h2>
<p class="ref-pane-open"><a class="tk-link" href="${sectionHref(item ? `item ${item}` : wanted)}">Open full page</a></p>${head}<div class="ref-prose">${bodies}</div></div>`;
  el.scrollTop = 0;
  // Vocabulary topics jump to their own item.
  const n = ITEM_SLUGS.indexOf(location.hash.match(/^#\/topic\/([^/?]+)/)?.[1]);
  if (n >= 0) {
    const target = el.querySelector(`#pane-item-${String(n + 1).padStart(2, '0')}`);
    if (target) el.scrollTop += target.getBoundingClientRect().top - el.getBoundingClientRect().top - 8;
  }
}

/* ---------- side panel tree ---------- */

export async function tocTree() {
  const bible = await loadBible().catch(() => null);
  return GROUPS.map(group => {
    const items = [];
    if (group === 'Start') items.push({ title: 'Style Bible home', href: '#/bible', level: 1 });
    for (const p of PAGES.filter(x => x.group === group)) {
      items.push({ title: p.title, href: `#/bible/${p.slug}`, level: 1 });
      const secs = (bible?.pages[p.slug]?.sections || []).filter(s => s.num);
      if (secs.length < 2) continue;
      secs.forEach((s, i) => {
        // The first section shares the page href, so it gets an anchor to stay distinct.
        items.push({ title: `${s.num} ${s.title.replace(/\s*\(.*\)$/, '')}`, href: i ? sectionHref(s.num) : `#/bible/${p.slug}/${anchorFor(s.num)}`, level: 2 });
        for (const line of s.lines) {
          const m = p.slug === 'vocabulary' && line.match(/^### (\d\d)\. (.*)$/);
          if (m) items.push({ title: `${m[1]} ${m[2].split(':')[0]}`, href: itemPageHref(m[1]), level: 3 });
        }
      });
    }
    return { title: group, items };
  });
}
