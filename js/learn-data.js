/** Vocabulary for #/learn. The 23 numbered terms (short line and mock) are read from
 *  bible/bible.md Part 3 at runtime, so the Bible stays the single source. Only the
 *  quiz wiring (ids, topic slugs, natural mock width) and the section 3.4 terms live here. */

// Bible number -> [id, term, topic slug, natural mock width in px]
export const NUMBERED = {
  '01': ['depth', 'Depth layers', 'depth', 300], '02': ['edge-light', 'Edge light', 'edge-light', 220],
  '03': ['ember', 'Ember', 'ember-term', 300], '04': ['ember-glow', 'Ember glow', 'ember-glow', 300],
  '05': ['signal', 'Signal', 'signal-term', 340], '06': ['ink', 'Ink', 'ink-term', 300],
  '07': ['keycap', 'Keycap edge', 'keycap-edge', 380], '08': ['kbd', 'Kbd', 'kbd', 160],
  '09': ['title-bar', 'Title bar', 'title-bar', 460], '10': ['toolbar', 'Toolbar', 'toolbar', 420],
  '11': ['side-rail', 'Side rail', 'side-rail', 60], '12': ['tool-window', 'Tool window', 'tool-window', 234],
  '13': ['canvas', 'Canvas', 'canvas', 320], '14': ['panel', 'Panel', 'panel', 280],
  '15': ['right-rail', 'Right rail', 'right-rail-and-inspector', 270], '16': ['status-bar', 'Status bar', 'status-bar', 340],
  '17': ['nav-menu', 'Nav menu', 'nav-menu', 266], '18': ['action-menu', 'Action menu', 'action-menu', 234],
  '19': ['switcher', 'Switcher', 'switcher', 302], '20': ['tooltip-peek', 'Tooltip and Peek', 'tooltip-and-peek', 390],
  '21': ['notice-tray', 'Notice tray', 'notice-tray', 340], '22': ['toast-banner', 'Toast and Banner', 'toast-and-banner', 340],
  '23': ['status-badge', 'Status badge', 'status-badge', 420]
};

const btn = (kind, label, extra = '') => `<button class="tk-button tk-button--${kind}" ${extra}>${label}</button>`;
const t = (id, term, slug, width, short, mock) => ({ id, term, slug, width, short, mock });

/** Section 3.4 and the identity words: short line from the Bible, mock built from tk-* classes and tokens. */
export const EXTRA = [
  t('app-shell', 'App shell', 'layout-desktop', 320, 'The fixed frame every app shares.',
    '<div class="lv-shell"><i></i><i></i><i></i><i></i><i></i><i></i></div>'),
  t('popover', 'Popover', 'popover', 240, 'A small floating layer anchored to a control.',
    `<div class="col" style="justify-items:start">${btn('secondary', 'Filter')}<div class="tk-action-menu" style="padding:12px;width:220px"><label class="tk-field"><span>Branch</span><input class="tk-input" value="main" style="width:100%"></label></div></div>`),
  t('dialog', 'Dialog', 'dialog', 320, 'Blocks the app until it is answered.',
    `<div class="lv-dim"><div class="lv-dialog"><div class="title">Delete branch?</div><p class="notice">fix/cache will be removed for everyone.</p><div class="lv-actions">${btn('ghost', 'Keep branch')}${btn('danger-confirm', 'Delete branch')}</div></div></div>`),
  t('sheet', 'Sheet', 'layout-and-touch', 240, 'A Dialog that slides from an edge.',
    '<div class="lv-dim lv-phone"><div class="lv-sheet"><span class="lv-handle"></span><div class="tk-action-item">Rename</div><div class="tk-action-item">Copy hash</div><div class="tk-action-item tk-action-item--danger">Delete build</div></div></div>'),
  t('scrim', 'Scrim', 'scrim', 260, 'Void at 62% behind a Sheet.',
    `<div class="lv-scrimdemo">${['main', 'feature/login', 'fix/cache', 'release/2.4'].map(b => `<div class="tk-row">${b}<span class="tk-status tk-status--success" style="margin-left:auto">Passing</span></div>`).join('')}<div class="lv-veil"></div></div>`),
  t('empty-state', 'Empty state', 'empty-state', 300, 'Body text and one action when there is nothing yet.',
    `<div class="lv-empty"><p class="body">No builds yet. Push a commit to start one.</p>${btn('secondary', 'Connect repository')}</div>`),
  t('primary', 'Primary button', 'button-primary', 180, 'The one main action in a view. Peach, weight 600.', btn('primary', 'Create project')),
  t('secondary', 'Secondary button', 'button-secondary', 180, 'Other actions. Raised, with a strong outline and ledge.', btn('secondary', 'Export')),
  t('ghost', 'Ghost button', 'button-ghost', 180, 'Quiet action for Toolbars and Panels. No ledge.', btn('ghost', 'Filter', 'style="background:var(--surface-hover)"')),
  t('danger', 'Danger button', 'button-danger', 180, 'Outlined red. Opens a confirmation Dialog.', btn('danger', 'Delete branch')),
  t('confirm', 'Confirm button', 'button-confirm', 180, 'The only solid red. Lives inside a Dialog.', btn('danger-confirm', 'Delete branch')),
  t('icon-button', 'Icon button', 'button-icon', 120, 'Square Ghost button with a Tooltip and aria-label.',
    '<button class="tk-button tk-button--ghost tk-button--icon" style="background:var(--surface-hover)" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg></button>'),
  t('app-mark', 'App mark', 'signatures', 80, 'The app initial on a keycap edge.',
    '<span class="tk-app-mark" style="background:var(--signature-teal);width:56px;height:56px;font-size:24px">B</span>'),
  t('signature', 'Signature', 'signatures', 300, 'One colour per app. Mark and Title bar dot only.',
    ['mauve', 'teal', 'pink', 'blue'].map(c => `<span class="tk-signature-dot" style="background:var(--signature-${c});width:40px;height:40px;display:inline-block;margin:6px"></span>`).join(''))
];

/** Terms whose pictures look too alike to sit in the same question. */
export const ALIKE = [
  ['ember', 'ember-glow', 'primary', 'keycap', 'secondary', 'danger'], ['edge-light', 'action-menu', 'popover', 'sheet'],
  ['signal', 'status-badge', 'panel'], ['right-rail', 'tooltip-peek'], ['app-mark', 'signature', 'title-bar'],
  ['dialog', 'confirm', 'scrim', 'sheet'], ['canvas', 'panel'], ['empty-state', 'secondary'], ['app-shell', 'canvas'], ['ghost', 'icon-button']
];

/** Never-say list (Bible 3.0): [wrong word, right id, why, ids that would also be a fair guess]. */
export const SYNONYMS = [
  ['card', 'panel', 'A Panel is flat and bordered. It never casts a shadow.'],
  ['box', 'panel', 'One name for a bordered group: Panel.'],
  ['tile', 'panel', 'One name for a bordered group: Panel.'],
  ['dropdown panel', 'popover', 'A Popover is a small layer anchored to a control.', ['action-menu', 'switcher']],
  ['flyout', 'popover', 'A Popover is a small layer anchored to a control.', ['action-menu', 'nav-menu', 'tooltip-peek', 'sheet']],
  ['sidebar menu', 'nav-menu', 'The Nav menu floats on the left and holds places.', ['sheet']],
  ['drawer', 'sheet', 'A Sheet is a Dialog sliding from an edge. The left menu is the Nav menu, never a drawer.', ['nav-menu', 'dialog']],
  ['context panel', 'action-menu', 'The Action menu holds things to do to the selection.', ['popover', 'panel']],
  ['picker', 'switcher', 'The Switcher swaps one type of object from the Title bar.', ['popover']],
  ['selector', 'switcher', 'The Switcher swaps one type of object from the Title bar.', ['popover']],
  ['hover card', 'tooltip-peek', 'Linger for 700ms and you get a Peek.', ['popover', 'panel']],
  ['notification centre', 'notice-tray', 'The Notice tray rolls up from the bell and keeps history.'],
  ['inbox', 'notice-tray', 'Notices are event history in the Notice tray.'],
  ['modal', 'dialog', 'A Dialog blocks the app until it is answered.'],
  ['popup', 'dialog', 'A Dialog blocks the app until it is answered.', ['popover', 'toast-banner']]
];
/** What to call the answer when the term covers two things. */
export const SAY_AS = { 'tooltip-peek': 'Peek' };
