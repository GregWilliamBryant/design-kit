/** Inline diagrams for the Reference, built from tk-* classes, inline SVG and tokens. */
import { esc } from './ui.js';
import { icon } from './icons.js';

const fig = (label, stage, caption) => `<figure class="ref-fig" aria-label="${esc(label)}"><div class="ref-fig__stage">${stage}</div><figcaption>${caption}</figcaption></figure>`;
const tag = t => `<code class="tk-code-inline">${t}</code>`;

function themes() {
  const side = (theme, name) => `<div class="tk-root ref-theme" data-theme="${theme}"><p class="tk-theme-tag">${name} · ${theme}</p><div class="tk-panel"><div class="heading">main <span class="tk-status tk-status--success">Passing</span></div><p class="body">Every push runs the full suite.</p><div class="rowf"><button type="button" class="tk-button tk-button--primary">New build</button><button type="button" class="tk-button tk-button--secondary">Export</button></div></div></div>`;
  return fig('Night and Day side by side', `<div class="ref-duo">${side('dark', 'Night')}${side('light', 'Day')}</div>`, 'The same Panel in both themes. Night is the default; Day is the fallback.');
}

function depth() {
  const layers = [
    ['Float', 'surface-raised + shadow-popover + edge-light', 'Menus, Peeks, anything hovering', 'float'],
    ['Lift', 'surface-raised', 'Secondary buttons, Popovers, Dialogs, Toasts', 'lift'],
    ['Floor', 'surface-base', 'Canvas, Panels', 'floor'],
    ['Deck', 'surface-chrome', 'Title bar, Toolbar, Side rail, Status bar', 'deck'],
    ['Void', 'surface-sunken', 'Wells, code, scrim base', 'void']
  ];
  return fig('Depth layers from Void to Float', `<div class="ref-depth">${layers.map(([n, t, u, c]) => `<div class="ref-layer ref-layer--${c}"><b>${n}</b><span class="ref-layer__tok">${t}</span><span class="ref-layer__use">${u}</span></div>`).join('')}</div>`, 'Nearer is lighter. Void is furthest, Float is nearest. Never skip two layers when nesting.');
}

function typeScale() {
  const roles = [['title-lg', '28 / 36', 600, 'Project overview'], ['title', '20 / 28', 600, 'Recent builds'], ['heading', '15 / 22', 600, 'Settings'], ['prose', '17 / 28', 400, 'Start quiet and get out of your way.'], ['body', '15 / 24', 400, 'Changes are saved as you work.'], ['control', '14 / 20', 500, 'Save changes'], ['notice', '14 / 20', 400, 'Build finished in 42s.'], ['label', '13 / 18', 500, 'Branch'], ['caption', '12 / 16', 500, 'Updated 2 min ago'], ['code', '14 / 22', 400, 'git push origin main'], ['code-sm', '13 / 18', 400, 'a1b2c3d  v2.4.0  12.8 ms']];
  return fig('The eleven text roles to scale', `<div class="ref-scale">${roles.map(([r, s, w, t]) => `<div class="ref-scale__row"><span class="ref-scale__meta"><b>${r}</b> ${s} · ${w}</span><span class="${r}">${esc(t)}</span></div>`).join('')}</div>`, 'Size / line in px, then weight. Sans for words, mono for code and numbers.');
}

function rulers() {
  const space = [['space-1', 4], ['space-2', 8], ['space-3', 12], ['space-4', 16], ['space-5', 20], ['space-6', 24], ['space-8', 32], ['space-12', 48]];
  const radius = [['radius-sm', '4'], ['radius-md', '6'], ['radius-lg', '10'], ['radius-full', '999']];
  const control = [['size-control-sm', 28, 'Dense'], ['size-control', 36, 'Default'], ['size-control-lg', 44, 'Touch']];
  const shell = [['size-statusbar', 28], ['size-titlebar', 48], ['size-toolbar', 52]];
  const widths = [['size-rail', 56], ['size-sidebar', 280]];
  return fig('Spacing ruler', `<div class="ref-ruler">${space.map(([t, v]) => `<div class="ref-ruler__row">${tag(t)}<span class="ref-ruler__bar" style="width:${v}px"></span><span class="code-sm">${v}px</span></div>`).join('')}</div>`, 'Spacing, drawn at true size on the 4px grid.')
    + fig('Radius samples', `<div class="rowf ref-center">${radius.map(([t, v]) => `<div class="ref-sample"><span class="ref-radius" style="border-radius:var(--${t})"></span>${tag(t)}<span class="code-sm">${v}px</span></div>`).join('')}</div>`, 'Four radii. Full is for avatars, Signature dots and counters only.')
    + fig('Control and shell sizes', `<div class="rowf ref-center ref-end">${control.map(([t, v, n]) => `<div class="ref-sample"><span class="ref-size" style="height:${v}px">${n} ${v}</span>${tag(t)}</div>`).join('')}</div><div class="rowf ref-center ref-end">${shell.map(([t, v]) => `<div class="ref-sample"><span class="ref-size ref-size--chrome" style="height:${v}px">${v}</span>${tag(t)}</div>`).join('')}</div><div class="ref-ruler">${widths.map(([t, v]) => `<div class="ref-ruler__row ref-ruler__row--wide">${tag(t)}<span class="ref-width" style="width:${v}px">${v}px</span></div>`).join('')}</div>`, 'Heights of controls and chrome, widths of the Side rail and Tool window.');
}

function shadows() {
  const t = (name, inner, use) => `<div class="ref-sample ref-sample--tile">${inner}${tag(name)}<span class="caption">${use}</span></div>`;
  return fig('Shadows and glows', `<div class="ref-tiles">${t('edge-light', '<span class="ref-tile ref-tile--edge"></span>', '1px top highlight')}${t('shadow-popover', '<span class="ref-tile ref-tile--shadow"></span>', 'Float layers only')}${t('glow-ember', '<span class="ref-tile ref-tile--ember">Focused</span>', 'One per view')}${t('glow-signal', '<span class="ref-tile ref-tile--plain"><span class="ref-dot"></span>Live</span>', 'Live Go dot only')}</div>`, 'Panels are flat. Only Float layers cast a shadow.');
}

function keycap() {
  const svg = `<svg class="ref-svg" viewBox="0 0 420 170" role="img" aria-label="Anatomy of a Primary button: label raised 2px above a 2px ledge">
<rect x="20" y="40" width="220" height="90" rx="14" class="ref-k-edge"/>
<path class="ref-k-face" d="M34 40h192a14 14 0 0 1 14 14v64H20V54a14 14 0 0 1 14-14z"/>
<text x="130" y="86" text-anchor="middle" class="ref-k-label">Create</text>
<path class="ref-k-lead" d="M180 56H262M240 124h22M62 130v18h200"/>
<text x="268" y="60">Face: accent</text><text x="268" y="76" class="ref-k-muted">label sits 2px higher</text>
<text x="268" y="128">Ledge: 2px inset</text><text x="268" y="152" class="ref-k-muted">accent-edge</text></svg>`;
  const state = (name, btn) => `<div class="ref-sample">${btn}<span class="caption">${name}</span></div>`;
  const p = (cls, attr = '') => `<button type="button" class="tk-button tk-button--primary ${cls}" ${attr}>Create</button>`;
  const colour = (cls, name, tok) => `<div class="ref-sample"><button type="button" class="tk-button tk-button--${cls}">${name}</button>${tag(tok)}</div>`;
  return fig('Keycap edge anatomy', svg, 'Enlarged five times or so: the key sits on its ledge.')
    + fig('Keycap states', `<div class="rowf ref-center">${state('Rest', p(''))}${state('Hover: lighter, glows', p('ref-is-hover'))}${state('Pressed: down 1px', p('ref-is-pressed'))}${state('Disabled: no ledge', p('', 'disabled'))}</div>`, 'Pressing moves the key down and removes the ledge.')
    + fig('Ledge colour by button', `<div class="rowf ref-center">${colour('primary', 'Create', 'accent-edge')}${colour('secondary', 'Export', 'border-strong')}${colour('danger', 'Delete', 'danger-fg')}${colour('danger-confirm', 'Delete branch', 'darker red')}${colour('ghost', 'Filter', 'no ledge')}</div>`, 'Ghost and Icon buttons are quiet. A ledge always means press me.');
}

function states() {
  const row = (cls, name, note) => `<div class="tk-row ${cls}">${name}<span class="caption ref-push">${note}</span></div>`;
  const motion = [['Key press', 80], ['Hover', 120], ['Menu and Peek pop', 180], ['Notice tray rise', 220], ['Tooltip delay', 400], ['Peek delay', 700]];
  return fig('Row states', `<div class="ref-states">${row('', 'Rest', 'no fill')}${row('ref-is-hover', 'Hover', 'surface-hover')}${row('is-selected', 'Selected', 'accent-subtle + 3px marker')}${row('ref-is-focus', 'Focus', '2px focus-ring, 2px offset')}${row('ref-is-off', 'Disabled', 'text-disabled')}</div><div class="tk-tabs ref-center"><span class="tk-tab is-active">Selected Tab</span><span class="tk-tab">Tab</span></div>`, 'Selected rows carry a marker on the leading edge; Tabs carry 2px underneath.')
    + fig('Motion and hover timing', `<div class="ref-ruler">${motion.map(([n, ms]) => `<div class="ref-ruler__row ref-ruler__row--motion"><span class="label">${n}</span><span class="ref-ruler__bar" style="width:${ms / 7}%"></span><span class="code-sm">${ms}ms</span></div>`).join('')}</div>`, 'Under reduced motion everything appears at once.');
}

function shell() {
  const r = (cls, name, note) => `<div class="ref-reg ref-reg--${cls}"><b>${name}</b>${note ? `<span>${note}</span>` : ''}</div>`;
  const desk = `<div class="ref-shell">${r('title', 'Title bar', '48')}${r('toolbar', 'Toolbar', '52')}${r('rail', 'Side rail', '56')}${r('window', 'Tool window', '280')}${r('canvas', 'Canvas', 'wide screens add columns')}${r('inspector', 'Inspector', 'optional')}${r('right', 'Right rail', '56')}${r('status', 'Status bar', '28')}</div>`;
  const phone = `<div class="ref-phone">${r('title', 'Title bar', '56')}${r('row', 'Row', '72')}${r('row', 'Row', '72')}${r('row', 'Row', '72')}${r('cta', 'Primary', '44, full width')}${r('tabbar', 'Tab bar', '64, four items')}</div>`;
  return fig('App shell on desktop', desk, 'Desktop: fixed regions, the Canvas takes the rest.')
    + fig('App shell on a phone', phone, 'Under 640px: Side rail becomes a Tab bar; Tool window and Inspector open as Sheets.');
}

function floating() {
  const l = (area, name, from, holds) => `<div class="ref-float ref-float--${area}"><b>${name}</b><span class="ref-float__from">${from}</span><span>${holds}</span></div>`;
  return fig('Home edge of every floating layer', `<div class="ref-edges">${l('switch', 'Switcher', '↓ Top, from the Title bar', 'Objects of one type')}${l('nav', 'Nav menu', '→ Left, from the Side rail', 'Places (nouns)')}${l('action', 'Action menu', '⋯ Right of the target', 'Actions (verbs)')}${l('peek', 'Peek', '← Right, from the Right rail', 'Read-only summary')}${l('tip', 'Tooltip', 'Beside the trigger', 'Name + shortcut')}${l('tray', 'Notice tray', '↑ Bottom, from the bell', 'Event history')}${l('toast', 'Toast', '↖ Bottom right', 'One event')}</div>`, 'One layer at a time. Esc, an outside click or a choice closes it.');
}

function writing() {
  const pair = (good, bad) => `<div class="ref-pair"><div><span class="tk-status tk-status--success">Do</span> ${good}</div><div><span class="tk-status tk-status--danger">Don’t</span> ${bad}</div></div>`;
  return fig('Writing examples', `<div class="ref-states ref-states--wide">${pair('Create project', 'Submit')}${pair('Build failed on step 3. View log', 'Oops! Something went wrong')}${pair('Saved 2 min ago', 'Successfully saved!')}</div>`, 'State what happened, then what to do.');
}

function icons() {
  const names = ['map', 'boards', 'devices', 'book', 'learn', 'agents', 'search', 'sun', 'moon', 'list', 'close', 'back', 'next', 'copy', 'plus', 'minus', 'fit', 'info'];
  return fig('The provisional icon set in use here', `<div class="ref-icons">${names.map(n => `<span class="ref-sample">${icon(n)}<span class="caption">${n}</span></span>`).join('')}</div>`, '20px, 1.5px stroke, round caps and joins, currentColor.');
}

function identity() {
  return fig('Buttons and Signatures', `<div class="rowf ref-center"><button type="button" class="tk-button tk-button--primary">Primary</button><button type="button" class="tk-button tk-button--secondary">Secondary</button><button type="button" class="tk-button tk-button--ghost">Ghost</button><button type="button" class="tk-button tk-button--danger">Danger</button><button type="button" class="tk-button tk-button--danger-confirm">Confirm</button><button type="button" class="tk-button tk-button--ghost tk-button--icon" aria-label="Icon button example">${icon('plus')}</button></div><div class="rowf ref-center">${['mauve', 'teal', 'pink', 'blue'].map(s => `<div class="ref-sample"><span class="tk-app-mark" style="background:var(--signature-${s})">B</span><span class="caption">${s}</span></div>`).join('')}</div>`, 'One Signature per app, on the App mark and Title bar dot only.');
}

/** Board map drawn from the layout table in section 4.1. */
function landscape(section) {
  const rows = (section?.lines || []).map(l => l.match(/^\|\s*(\d+)\s*\|[^|]*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|/)).filter(Boolean);
  if (!rows.length) return '';
  const boxes = rows.map(([, n, title, x, y, w, h]) => `<g><title>${esc(title)}</title><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="80"/><text x="${+x + +w / 2}" y="${+y + +h / 2 + 100}" text-anchor="middle">${n}</text></g>`).join('');
  return fig('Positions of the 15 boards', `<svg class="ref-svg ref-map" viewBox="-100 200 11224 12004" role="img" aria-label="The 15 boards laid out in rows">${boxes}</svg>`, 'Numbers match the table. Rows: Language, Vocabulary, Phone, 1080p, Ultrawide, 4K.');
}

const BY_NUM = { '2.2': themes, '2.3': depth, '2.4': typeScale, '2.5': rulers, '2.6': shadows, '2.7': keycap, '2.8': states, '2.9': shell, '2.10': floating, '2.11': writing, '2.12': icons, '3.4': identity, '4.1': landscape };
/** Diagram HTML for a section ({num, lines}), or ''. */
export const diagramFor = section => BY_NUM[section?.num]?.(section) || '';
