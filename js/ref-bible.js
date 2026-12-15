/**
 * The Bible as data: loads bible/bible.md, splits it into Reference pages at runtime and
 * maps section numbers ("2.7", "3.1", "F.1", "App. A", "3 (01)") to routes.
 */
import { loadText, loadTopics } from './store.js';
import { openFence, closesFence, slugify, plain } from './md.js';

export const BIBLE_URL = 'bible/bible.md';

const page = (slug, title, group, blurb, nums = []) => ({ slug, title, group, blurb, nums });
export const PAGES = [
  page('read-first', 'Read this first', 'Start', 'What the file is for, which source wins and the words used.', ['0.1']),
  page('intent', 'Intent and history', 'Start', 'What the owner wants, standing preferences, decisions.', ['1.1', '1.2', '1.3', '1.4', '1.5']),
  page('principles', 'Principles and themes', 'Style Bible', 'The rules of the look, Night and Day.', ['2.1', '2.2']),
  page('colour', 'Colour', 'Style Bible', 'Every token in both themes, depth layers, Signal and Ink.', ['2.3']),
  page('type', 'Type', 'Style Bible', 'Two families, eleven roles.', ['2.4']),
  page('space', 'Space, radius and size', 'Style Bible', 'The 4px grid, four radii, control sizes.', ['2.5']),
  page('shadows', 'Shadows and glows', 'Style Bible', 'Edge light, Ember glow, Signal glow.', ['2.6']),
  page('keycap', 'Keycap edge', 'Style Bible', 'The 2px ledge that means press me.', ['2.7']),
  page('states', 'States and focus', 'Style Bible', 'Hover, selected, focus, disabled, motion.', ['2.8']),
  page('layout', 'Layout rules', 'Style Bible', 'The App shell, touch and wide screens.', ['2.9']),
  page('floating-layers', 'Floating layers', 'Style Bible', 'What goes where and from which edge.', ['2.10']),
  page('writing', 'Writing rules', 'Style Bible', 'British English, sentence case, verb-first.', ['2.11']),
  page('icons', 'Iconography', 'Style Bible', 'Outline icons at 1.5px stroke.', ['2.12']),
  page('scrollbar', 'Scrollbar (added)', 'Style Bible', 'Slim thumb, no track. Added by the Handbook, awaiting approval.', ['add-scrollbar']),
  page('do-and-dont', 'Do and don’t', 'Style Bible', 'The rules in one breath.', ['2.13']),
  page('vocabulary', 'Vocabulary and components', 'Vocabulary', 'All 23 items, each with a live mock.', ['3.0', '3.1', '3.2', '3.3', '3.4']),
  page('screens', 'Canvas and screens', 'Screens', 'The Landscape layout and every screen with its callouts.', ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6']),
  page('build-brief', 'Handbook build brief', 'Handbook', 'What this web app is and must do.', Array.from({ length: 15 }, (_, i) => `5.${i + 1}`)),
  page('topic-map', 'Topic map', 'Handbook', 'Every topic page and the callout term mapping.', ['6.1', '6.2', '6.3', '6.4', '6.5', '6.6', '6.7']),
  page('acceptance', 'Acceptance and updates', 'Handbook', 'Checklists, agent checklist, update workflow.', ['7.1', '7.2', '7.3', '7.4', '7.5']),
  ...[['a', 'tokens.css'], ['b', 'bundle.css'], ['c', 'tokens.json'], ['d', 'canvas.json and board CSS'], ['e', 'Generator sources'], ['f', 'Changelogs and docs'], ['g', 'End of file']]
    .map(([k, t]) => page(`appendix-${k}`, `Appendix ${k.toUpperCase()}: ${t}`, 'Appendices', 'Verbatim source.', [`app-${k}`]))
];
const PART_PAGE = { 0: 'read-first', 1: 'intent', 2: 'principles', 3: 'vocabulary', 4: 'screens', 5: 'build-brief', 6: 'topic-map', 7: 'acceptance' };

/** Topic slug for each of the 23 numbered vocabulary items (spec 6.3). */
export const ITEM_SLUGS = ['depth', 'edge-light', 'ember-term', 'ember-glow', 'signal-term', 'ink-term', 'keycap-edge', 'kbd', 'title-bar', 'toolbar', 'side-rail', 'tool-window', 'canvas', 'panel', 'right-rail-and-inspector', 'status-bar', 'nav-menu', 'action-menu', 'switcher', 'tooltip-and-peek', 'notice-tray', 'toast-and-banner', 'status-badge'];

export const pageBySlug = slug => PAGES.find(p => p.slug === slug);

/** Normalise a section reference to {num, item, sub}. */
export function parseNum(value) {
  const s = String(value ?? '').trim();
  let m;
  if (!s) return {};
  if ((m = s.match(/^3(?:\.\d)?\s*\(\s*(\d{1,2})\s*\)/)) || (m = s.match(/^item[- ]?(\d{1,2})$/i))) return { item: m[1].padStart(2, '0') };
  if ((m = s.match(/^(?:app(?:endix|\.)?[\s-]*)([a-g])(?:\.(\d))?/i)) || (m = s.match(/^([a-g])(?:\.(\d))?$/i))) return { num: 'app-' + m[1].toLowerCase(), sub: m[2] };
  if ((m = s.match(/^(\d+)[.-](\d+)/))) return { num: `${+m[1]}.${+m[2]}` };
  if ((m = s.match(/^(?:part\s*)?(\d)$/i))) return { num: m[1] };
  return { num: s };
}
export const anchorFor = num => String(num).replace('.', '-');
export const itemPageHref = item => `#/bible/vocabulary/item-${item}`;

export function pageForNum(num) {
  return PAGES.find(p => p.nums.includes(num)) || pageBySlug(PART_PAGE[String(num).split('.')[0]]);
}

export function sectionHref(value) {
  const { num, item } = parseNum(value);
  if (item) return itemPageHref(item);
  if (!num) return '#/bible';
  const p = pageForNum(num);
  if (!p) return '#/bible';
  return p.nums[0] === num || !num.includes('.') ? `#/bible/${p.slug}` : `#/bible/${p.slug}/${anchorFor(num)}`;
}

/** The spec has no Scrollbar section. This page is written from the Scrollbar topic and the shared stylesheet, and says so. */
function scrollbarSection(t, css) {
  const list = a => (a || []).map(x => `- ${x}`).join('\n');
  const md = `## Scrollbar

> Added by the Handbook. It is not in the master spec yet and waits for the owner's approval (see ADDITIONS.md).

${t.description}

### Do

${list(t.rules)}

### Don't

${list(t.dont)}

### Tokens

${(t.tokens || []).map(x => '`' + x + '`').join(', ')}

### Stylesheet

Load \`scrollbar.css\` after \`tokens.css\`. No class is needed.

\`\`\`css
${css.trim()}
\`\`\`

[See it live in Explore](#/topic/scrollbar)
`;
  return { num: 'add-scrollbar', part: 2, title: 'Scrollbar', lines: md.split('\n') };
}

function parse(raw, extra = []) {
  const lines = raw.split('\n');
  const sections = [];
  let part = 0, mark = null, cur = { num: null, part: 0, title: '', lines: [] }, partIntro = [];
  const push = () => { if (cur.lines.length) sections.push(cur); };
  const start = (num, title, lead) => { push(); cur = { num, part, title, lines: [...partIntro, ...lead] }; partIntro = []; };
  for (const line of lines) {
    if (mark) { if (closesFence(line, mark)) mark = null; cur.lines.push(line); continue; }
    const fence = openFence(line);
    if (fence) { mark = fence[1]; cur.lines.push(line); continue; }
    let m;
    if ((m = line.match(/^# (?:PART (\d+)|APPENDICES)/))) {
      push(); cur = { num: null, part: m[1] ? +m[1] : 'app', title: '', lines: [] };
      part = cur.part; partIntro = [line];
      continue;
    }
    if ((m = line.match(/^## (\d+\.\d+)\s+(.*)$/))) { start(m[1], m[2], [line]); continue; }
    if ((m = line.match(/^## APPENDIX ([A-G]):?\s*(.*)$/))) { part = 'app'; start('app-' + m[1].toLowerCase(), m[2], [line]); continue; }
    if (part && partIntro.length && cur.num === null) { partIntro.push(line); continue; }
    cur.lines.push(line);
  }
  push();
  sections.push(...extra);

  const pages = {};
  for (const s of sections) {
    const p = s.num ? pageForNum(s.num) : pageBySlug(PART_PAGE[s.part] || 'read-first');
    if (!p) continue;
    (pages[p.slug] ??= { ...p, sections: [] }).sections.push(s);
  }
  for (const p of Object.values(pages)) p.md = p.sections.map(s => s.lines.join('\n')).join('\n').replace(/\n-{3,}\s*$/, '').trim() + '\n';

  const prompt = raw.match(/### The ready-to-paste prompt[\s\S]*?```\n([\s\S]*?)\n```/)?.[1] || '';
  const terms = {};
  for (const s of sections.filter(s => s.num === '6.6')) {
    for (const l of s.lines) {
      const m = l.match(/^\|\s*([^|]+?)\s*\|\s*([a-z0-9-]+)\s*\|\s*$/);
      if (m) terms[m[1].toLowerCase()] = m[2];
    }
  }
  return { raw, sections, pages, prompt, terms };
}

let cached;
export function loadBible() {
  cached ??= Promise.all([loadText(BIBLE_URL), loadTopics().catch(() => ({})), loadText('assets/css/scrollbar.css').catch(() => '')])
    .then(([raw, topics, css]) => parse(raw, topics.scrollbar ? [scrollbarSection(topics.scrollbar, css)] : []))
    .catch(e => { cached = null; throw e; });
  return cached;
}

/** Searchable units: one per heading, with its own href and body text. */
export function bibleUnits(bible) {
  const units = [];
  for (const p of Object.values(bible.pages)) {
    for (const s of p.sections) {
      const base = s.num ? (s.num.startsWith('app-') ? `#/bible/${p.slug}` : sectionHref(s.num)) : `#/bible/${p.slug}`;
      let unit = { title: s.num && !s.num.startsWith('app-') ? `${s.num} ${s.title}` : s.title || p.title, page: p.title, href: base, body: '' };
      const seen = {};
      let mark = null;
      for (const line of s.lines) {
        if (mark) { if (closesFence(line, mark)) mark = null; else unit.body += ' ' + line; continue; }
        const f = openFence(line);
        if (f) { mark = f[1]; continue; }
        const h = line.match(/^#{3,4}\s+(.*)$/);
        if (h) {
          units.push(unit);
          const item = h[1].match(/^(\d\d)\.\s/);
          let id = item ? `item-${item[1]}` : slugify(h[1]);
          if (seen[id]) id += '-' + ++seen[id]; else seen[id] = 1;
          unit = { title: plain(h[1]), page: p.title, href: `#/bible/${p.slug}/${id}`, body: '' };
        } else if (!/^#{1,2} /.test(line)) unit.body += ' ' + plain(line).replace(/\|/g, ' ');
      }
      units.push(unit);
    }
  }
  return units;
}
