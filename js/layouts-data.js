/** Devices, callouts and rules for the Screen layout lab. Text follows spec 2.9, 2.10 and 4.6; nothing is invented. */
export const DEVICES = {
  mobile: { tab: 'Phone', w: 390, h: 844, frame: 'phone', topic: 'layout-mobile', note: '390 × 844 · touch', boards: ['Phone1Builds', 'Phone2Detail', 'Phone3Notices'] },
  web: { tab: 'Web', w: 1280, h: 800, frame: 'browser', topic: 'layout-web', note: 'Browser window. 1280 × 800 is a sample size, not a spec size', boards: [] },
  desktop: { tab: 'Desktop', w: 1920, h: 1080, frame: 'screen', topic: 'layout-desktop', note: '1920 × 1080 · desktop', boards: ['Desk1080Workspace', 'Desk1080Layers'] },
  ultrawide: { tab: 'Ultrawide', w: 3440, h: 1440, frame: 'screen', topic: 'layout-ultrawide', note: '3440 × 1440 · 21:9', boards: ['Ultrawide'] },
  '4k': { tab: '4K', w: 3840, h: 2160, frame: 'screen', topic: 'layout-4k', note: '3840 × 2160 · 100% scale', boards: ['UHD4KOverview', 'UHD4KSplit'] }
};

export const BOARDS = {
  Phone1Builds: 'Phone · Builds list', Phone2Detail: 'Phone · Build detail with Action sheet', Phone3Notices: 'Phone · Notice tray',
  Desk1080Workspace: '1080p · Workspace', Desk1080Layers: '1080p · Floating layers', Ultrawide: 'Ultrawide · Pipeline',
  UHD4KOverview: '4K · Overview', UHD4KSplit: '4K · Split canvas'
};

/** [region, fx, fy, term, topic, rule, tokens]. fx/fy place the pin on the region. */
const TOUCH = [
  ['titlebar', 0.04, 0.05, 'Title bar', 'title-bar', 'Same bar, 56px on touch.', 'size-titlebar 48 → 56'],
  ['switcher', 1, 0.5, 'Switcher', 'switcher', 'Tap the project to open a Switcher sheet.', 'tk-bar-item · surface-raised'],
  ['barIcons', 0.05, 1, 'Right rail icons', 'right-rail-and-inspector', 'Right rail icons move up into the Title bar. A tap opens the Inspector; no Tooltip or Peek.', 'tk-rail-btn · 44px'],
  ['tabs', 0.75, 0.5, 'Tabs', 'tabs', 'Filter the list. Ember underline marks the active tab.', 'tk-tab · accent-strong 2px'],
  ['row', 0.55, 0.5, 'Row', 'row', '72px tall for thumbs. Status sits right, with a word.', 'min-height 72'],
  ['primary', 0.06, 0.1, 'Primary, large', 'button-primary', '44px, full width, one per screen. The ledge stays.', 'tk-button--lg'],
  ['tabbar', 0.15, 0.1, 'Tab bar', 'tab-bar', 'The Side rail drops to the bottom. Four items at most.', '64px · surface-chrome']
];
const frame = (tw, extra) => [
  ['titlebar', 0.55, 0.5, 'Title bar', 'title-bar', 'App mark, project, branch, account. Still 48px on any screen.', 'size-titlebar 48'],
  ['toolbar', 0.45, 0.5, 'Toolbar', 'toolbar', 'Ghost actions, then one Primary at the far right.', 'size-toolbar 52'],
  ['siderail', 0.5, 0.45, 'Side rail', 'side-rail', '56px at every size. Icons do not grow. Click one for the Nav menu.', 'size-rail 56'],
  ['toolwindow', 0.6, 0.6, 'Tool window', 'tool-window', tw, 'size-sidebar 280'],
  ['canvas', 0.6, 0.5, 'Canvas', 'canvas', 'Where the work happens. Wide screens add columns, never bigger controls. Prose stops at 70ch.', 'space-6 · title-lg'],
  ...extra,
  ['rightrail', 0.5, 0.45, 'Right rail', 'right-rail-and-inspector', 'Panels about the selection. Hover for a Tooltip, linger for a Peek, click for the Inspector.', 'size-rail 56'],
  ['statusbar', 0.2, 0.5, 'Status bar', 'status-bar', 'Sync, branch, counts and the notice bell.', 'size-statusbar 28']
];
export const CALLOUTS = {
  touch: TOUCH,
  desk: frame('280px beside the rail. Selected row: Ember wash and marker.', [
    ['primary', 0, 1, 'Primary button', 'button-primary', 'One per view, with a keycap ledge. 36px.', 'accent · accent-edge'],
    ['panels', 0.98, 0, 'Panel', 'panel', 'Flat and bordered. Never a card, never a shadow.', 'border-subtle · radius-lg'],
    ['table', 0.8, 0.3, 'Table', 'table', 'Plain rows. Mono for hashes. Selected row washes Ember.', 'code-sm · accent-subtle'],
    ['code', 0.9, 0.4, 'Code block', 'code-block', 'Logs and code sit down in the Void.', 'surface-sunken · code']
  ]),
  ultra: frame('Stays 300px on the ultrawide example. Extra width never goes here.', [
    ['stages', 0.02, 0, 'Panel row', 'panel', 'Four Panels across, one per pipeline stage.', 'grid 4 × 1fr · space-4'],
    ['table', 0.3, 0.3, 'Table', 'table', 'Fifteen rows fit with no scrolling.', 'rows 44px'],
    ['code', 0.5, 0.15, 'Code block', 'code-block', 'Sits beside the Table when there is room.', 'surface-sunken · code'],
    ['inspector', 0.5, 0.4, 'Inspector', 'right-rail-and-inspector', 'Docked beside the Canvas. Selection details.', 'width 440']
  ]),
  uhd: frame('320px here. Wider only when labels need it.', [
    ['panels', 0.02, 0, 'Panel grid', 'panel', 'Six across at 3840. Add columns, not size.', 'grid 6 × 1fr'],
    ['table', 0.3, 0.4, 'Table', 'table', 'Twenty-eight rows visible. No pagination needed.', 'rows 44px'],
    ['queue', 0.02, 0.1, 'Short list', 'tool-window', 'Short lists live in a Panel beside the Table.', 'tk-panel · tk-row 36'],
    ['code', 0.9, 0.3, 'Code block', 'code-block', 'Capped at 12 lines, then scrolls.', 'surface-sunken · code'],
    ['inspector', 0.5, 0.45, 'Inspector', 'right-rail-and-inspector', 'Wider at 4K: 480px. Selection details and jobs.', 'width 480']
  ])
};

const ALWAYS = ['One Primary button per view.', 'Add columns and panes. Never scale controls up.'];
const FRAME = 'App shell, top to bottom: Title bar 48, Toolbar 52, then Side rail 56, Tool window 280, Canvas, optional Inspector and Right rail 56, Status bar 28.';
const LAYERS = 'One floating layer at a time. Esc, an outside click or a choice closes it. Hover layers close when the pointer leaves.';
export const RULES = {
  mobile: ['Under 640px these touch rules apply.', 'Title bar 56. Rows 72. Controls 44. The large Primary is full width.', 'The Side rail becomes a bottom Tab bar: 64px, at most four items.', 'Tool window, Inspector and Nav menu open as Sheets.', 'Action menu becomes a bottom sheet: radius 16, 48px rows, no Kbd, Danger last in red after a divider.', 'Right rail icons move up into the Title bar. Tooltips and Peeks are dropped; a tap opens the Inspector.', 'Notice tray fills 80% of the height, with a drag handle. Scrim is Void at 62%.', ALWAYS[0]],
  web: ['A web app in a browser window follows the same rules by width.', 'Under 640px: the phone touch rules.', 'From 640px: the App shell with 36px controls. Wider windows add columns and panes, never bigger controls.', FRAME, 'Canvas prose is at most 70ch wide.', 'Tablet layout: Not decided yet.', 'Breakpoints between 640 and 1280px: Not decided yet.'],
  desktop: [FRAME, 'Controls are 36px. 28px only in dense tables; 44px for the main action of a Dialog.', 'Nav menu 264, Action menu 232 (32px rows), Switcher 300, Peek 260, Toast and Notice tray at most 360.', 'Tooltip after 400ms of hover, Peek after 700ms.', LAYERS, ...ALWAYS],
  ultrawide: [...ALWAYS, 'Tool window stays narrow (300px on the example). Extra width goes to columns and panes.', 'Stage Panels four across; the Code block sits beside the Table.', 'The Inspector is docked (440px on the example). Canvas padding space-8.', 'Canvas prose is at most 70ch wide.'],
  '4k': [...ALWAYS, 'Density holds: controls stay 36px at 100% scale.', 'Six Panels across. Short lists and logs sit beside the Table.', 'Tool window 320px, Inspector 480px on the example.', 'The split canvas compares two builds in equal halves with one divider.', 'Canvas prose is at most 70ch wide.']
};

/** Playground: which rules are on at a width. [label, test] */
export const SWITCHES = [
  ['Touch rules: Title bar 56, rows 72, controls 44', w => w < 640],
  ['Tab bar at the bottom; Tool window, Inspector and menus as Sheets', w => w < 640],
  ['Right rail icons in the Title bar; no Tooltips or Peeks', w => w < 640],
  ['App shell: rails, Tool window, Status bar; controls 36', w => w >= 640],
  ['Docked Inspector, four stage Panels, Code beside Table (as on the ultrawide example)', w => w >= 3440 && w < 3840],
  ['Six Panels, short list beside Table, Inspector 480 (as on the 4K example)', w => w >= 3840],
  ['Never scale controls up', () => true]
];
