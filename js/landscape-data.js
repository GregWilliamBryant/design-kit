/** Static knowledge about the boards: rows, screen order and topic slugs (spec 6.1 to 6.6). */

/** Screen boards, in the same order as data/callouts.json. */
export const SCREENS = ['Phone1Builds', 'Phone2Detail', 'Phone3Notices', 'Desk1080Workspace', 'Desk1080Layers', 'Ultrawide', 'UHD4KOverview', 'UHD4KSplit'];

export const ROWS = [
  { id: 'language', title: 'Language', boards: ['Main', 'Type', 'Keys', 'Themes'], note: 't_Language' },
  { id: 'vocabulary', title: 'Vocabulary', boards: ['VocabNightTerms', 'VocabAppRegions', 'VocabLayers'], note: 't_Vocabulary' },
  { id: 'phone', title: 'Phone', boards: ['Phone1Builds', 'Phone2Detail', 'Phone3Notices'], note: 't_Phone390844' },
  { id: '1080p', title: '1080p', boards: ['Desk1080Workspace', 'Desk1080Layers'], note: 't_1080p19201080' },
  { id: 'ultrawide', title: 'Ultrawide', boards: ['Ultrawide'] },
  { id: '4k', title: '4K', boards: ['UHD4KOverview', 'UHD4KSplit'], note: 't_4K38402160' }
];

/** Spec 6.6: callout term to topic slug. */
export const TERMS = {
  'Action menu': 'action-menu', 'Action sheet': 'action-menu', 'Back': 'button-ghost', 'Banner': 'toast-and-banner',
  'Bell': 'notice-tray', 'Canvas': 'canvas', 'Code block': 'code-block', 'Danger item': 'action-menu',
  'Ghost action': 'button-ghost', 'Group label': 'notice-tray', 'Half canvas': 'canvas', 'Handle': 'notice-tray',
  'Inspector': 'right-rail-and-inspector', 'Kbd': 'kbd', 'Nav menu': 'nav-menu', 'No Kbd': 'kbd',
  'Notice bell': 'notice-tray', 'Notice row': 'notice-tray', 'Notice tray': 'notice-tray', 'Panel': 'panel',
  'Panel grid': 'panel', 'Panel row': 'panel', 'Peek': 'tooltip-and-peek', 'Primary button': 'button-primary',
  'Primary, large': 'button-primary', 'Right rail': 'right-rail-and-inspector', 'Row': 'row', 'Scrim': 'scrim',
  'Short list': 'tool-window', 'Side rail': 'side-rail', 'Split canvas': 'canvas', 'Status badge': 'status-badge',
  'Status bar': 'status-bar', 'Switcher': 'switcher', 'Switcher trigger': 'switcher', 'Tab bar': 'tab-bar',
  'Table': 'table', 'Tabs': 'tabs', 'Title bar': 'title-bar', 'Toast': 'toast-and-banner',
  'Tool window': 'tool-window', 'Tooltip': 'tooltip-and-peek', 'Unread dot': 'notice-tray'
};

/** Spec 6.3: vocabulary card number (1 to 23) to slug. */
export const VOCAB = ['depth', 'edge-light', 'ember-term', 'ember-glow', 'signal-term', 'ink-term', 'keycap-edge', 'kbd',
  'title-bar', 'toolbar', 'side-rail', 'tool-window', 'canvas', 'panel', 'right-rail-and-inspector', 'status-bar',
  'nav-menu', 'action-menu', 'switcher', 'tooltip-and-peek', 'notice-tray', 'toast-and-banner', 'status-badge'];

const TYPE_ROLES = ['title-lg', 'title', 'heading', 'prose', 'body', 'control', 'notice', 'label', 'caption', 'code', 'code-sm'];

/** Topics shown on the non-screen boards, for the "Topics near here" list. */
export const BOARD_TOPICS = {
  Main: ['colour', 'depth-layers', 'ember', 'signal', 'ink', 'signatures'],
  Type: ['type', ...TYPE_ROLES.map(r => `type-${r}`)],
  Keys: ['button-primary', 'button-secondary', 'button-ghost', 'button-danger', 'button-icon', 'status-badge', 'kbd', 'field-input', 'tabs', 'toast-and-banner'],
  Themes: ['themes'],
  VocabNightTerms: VOCAB.slice(0, 8),
  VocabAppRegions: VOCAB.slice(8, 16),
  VocabLayers: VOCAB.slice(16)
};

/** A readable title for a slug whose topic has not been written yet. */
export const slugTitle = slug => {
  const s = slug.startsWith('type-') ? `type: ${slug.slice(5)}` : slug.replace(/-term$/, '').replace(/-/g, ' ');
  return s[0].toUpperCase() + s.slice(1);
};
