/**
 * The Buildboard App shell, live: markup and floating-layer behaviour (spec 2.9, 2.10, 4.5).
 * Reusable: createShell({width, height, onRegion, onRender, onLayer}) returns {el, mode, setSize, open, close, destroy}.
 * The element is drawn at true device size; the caller scales it with a CSS transform.
 * Layout follows the WIDTH GIVEN, never the browser viewport. Styles: assets/css/views/layouts.css (.lay-shell).
 * Every region carries data-region="<key>" so callers can pin callouts to it.
 */

/** Which composition a width gets. 640 is the spec's rule; 3440 and 3840 copy the example screens. */
export const modeFor = w => (w < 640 ? 'touch' : w >= 3840 ? 'uhd' : w >= 3440 ? 'ultra' : 'desk');
const COMPOSE = { desk: { tw: 280, iw: 0, rows: 7 }, ultra: { tw: 300, iw: 440, rows: 15 }, uhd: { tw: 320, iw: 480, rows: 28 } };

const P = {
  builds: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.01"/>',
  chat: '<path d="M5 6h14v9h-8l-4 3v-3H5z"/>',
  bars: '<path d="M6 19v-8M12 19V5M18 19v-6"/>',
  branch: '<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="9" r="2"/><path d="M7 8v8M17 11c0 3-4 4-10 5"/>',
  chevd: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  warn: '<path d="M12 4 3 19h18z"/><path d="M12 10v4M12 17v.01"/>',
  bad: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  more: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  pencil: '<path d="M5 19l1-4 9-9 3 3-9 9z"/>',
  trash: '<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>',
  rerun: '<path d="M5 12a7 7 0 1 1 2 5"/><path d="M5 18v-5h5"/>'
};
const ic = (n, s = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${P[n]}</svg>`;
const st = (k, t) => `<span class="tk-status tk-status--${k}">${t}</span>`;

const BUILDS = [['#412', 'main', 'success', 'Passing', '1m 42s', '2 min ago', 'a1b2c3d'], ['#411', 'feature/login', 'danger', 'Failed', '2m 08s', '14 min ago', '9f8e7d6'], ['#410', 'fix/cache', 'attention', 'Pending', '—', '31 min ago', '4c5d6e7'], ['#409', 'release/2.4', 'done', 'Merged', '3m 15s', '1 h ago', '7a6b5c4'], ['#408', 'main', 'success', 'Passing', '1m 39s', '2 h ago', '2d3e4f5'], ['#407', 'chore/deps', 'success', 'Passing', '1m 51s', '3 h ago', '8b9a0c1'], ['#406', 'feature/search', 'danger', 'Failed', '1m 12s', '5 h ago', '1c2d3e4'], ['#405', 'main', 'success', 'Passing', '1m 44s', 'Yesterday', '5f6a7b8']];
const builds = n => Array.from({ length: n }, (_, i) => [`#${412 - i}`, ...BUILDS[i % 8].slice(1)]);
const PANELS = [['Tests', 'success', 'Passing', '412 passed · 0 failed'], ['Deploy', 'attention', 'Pending', 'waiting for review'], ['Coverage', 'neutral', 'Draft', '81.4% of lines'], ['Queue', 'neutral', '2 waiting', 'next: feature/login'], ['Cache', 'success', 'Warm', '94% of steps reused'], ['Artifacts', 'done', 'Stored', '3 files · 18 MB']];
const LOG = [['13:41:58', 'npm ci', 'm'], ['13:42:03', 'npm run lint', 'm'], ['13:42:09', 'npm test', 'm'], ['13:42:31', '412 passed, 0 failed', 'ok'], ['13:42:32', 'npm run build', 'm'], ['13:42:44', 'built in 12.1s', 'ok'], ['13:42:45', 'docker push web-app:a1b2c3d', 'm'], ['13:42:51', 'pushed', 'ok'], ['13:42:52', 'deploy waiting for review', 'w'], ['13:42:52', 'notified 2 reviewers', 'm'], ['13:43:10', 'review requested by Sam', 'm'], ['13:43:11', 'idle', 'm']];
const STAGES = [['Build', 'success', 'Done', [['ok', 'Install', '8s'], ['ok', 'Lint', '12s'], ['ok', 'Compile', '21s']]], ['Test', 'success', 'Done', [['ok', 'Unit', '31s'], ['ok', 'Browser', '44s'], ['ok', 'Types', '9s']]], ['Package', 'success', 'Done', [['ok', 'Image', '18s'], ['ok', 'Scan', '11s'], ['ok', 'Push', '6s']]], ['Deploy', 'attention', 'Waiting', [['warn', 'Approval', '2 min'], ['ok', 'Staging', '—'], ['ok', 'Region 1', '—']]]];
const NAV = [['builds', 'Builds', '128'], ['play', 'Running', '3'], ['rerun', 'Scheduled', '4'], ['branch', 'Branches', '12']];
const RIGHT = [['info', 'Details', 'D'], ['bars', 'Insights', 'I'], ['chat', 'Comments', 'C']];

/* ---------- shared pieces ---------- */
const panel = (p, region = '') => `<section class="tk-panel"${region}><div class="lay-between heading"><span>${p[0]}</span>${st(p[1], p[2])}</div><div class="code-sm muted">${p[3]}</div></section>`;
const panels = n => `<div class="lay-panels lay-n${n}" data-region="panels">${PANELS.slice(0, n).map(p => panel(p)).join('')}</div>`;
const code = n => `<div class="tk-code-block lay-code" data-region="code">${LOG.slice(0, n).map(([t, x, k]) => `<div><span class="muted">${t}</span> <span class="lay-log-${k}">${x}</span></div>`).join('')}</div>`;
const table = n => `<div data-region="table"><table class="tk-table"><thead><tr><th scope="col">Build</th><th scope="col">Branch</th><th scope="col">Status</th><th scope="col">Duration</th><th scope="col">Started</th></tr></thead><tbody>${builds(n).map((b, i) => `<tr data-ctx="${b[0]} · ${b[1]}"${i ? '' : ' class="lay-sel"'}><th scope="row">${b[0]}</th><td>${b[1]}</td><td>${st(b[2], b[3])}</td><td class="m">${b[4]}</td><td>${b[5]}</td></tr>`).join('')}</tbody></table></div>`;
const tabs = names => `<div class="tk-tabs" data-region="tabs">${names.map((n, i) => `<span class="tk-tab${i ? '' : ' is-active'}">${n}</span>`).join('')}</div>`;
const jobRow = ([i, n, d]) => `<div class="tk-row lay-job">${ic(i, 16)}<span>${n}</span><span class="code-sm muted lay-end">${d}</span></div>`;

/* ---------- desktop composition ---------- */
function canvas(mode, s) {
  const head = `<div class="lay-head" data-region="canvas"><div class="lay-row"><h1 class="title-lg">${s.branch}</h1>${st('success', 'Passing')}</div><p class="body muted">Last build ran 2 min ago on every push to ${s.branch}.</p></div>`;
  const nav = tabs(mode === 'uhd' ? ['Overview', 'Jobs', 'Logs', 'Settings'] : ['Overview', 'Jobs', 'Logs']);
  if (mode === 'desk') return head + nav + panels(3) + table(7) + code(8);
  if (mode === 'ultra') return `${head}${nav}<div class="lay-stages" data-region="stages">${STAGES.map(([t, k, x, jobs]) => `<section class="tk-panel"><div class="lay-between heading"><span>${t}</span>${st(k, x)}</div>${jobs.map(jobRow).join('')}</section>`).join('')}</div><div class="lay-split lay-32">${table(15)}${code(12)}</div>`;
  const queue = [['feature/login', '#413'], ['release/2.5', '#414']].map(([b, n]) => `<div class="tk-row">${ic('play', 16)}<span>${b}</span><span class="code-sm muted lay-end">${n}</span></div>`).join('');
  return `${head}${nav}${panels(6)}<div class="lay-split lay-21">${table(28)}<div class="lay-stack"><section class="tk-panel" data-region="queue"><div class="heading">Queue</div>${queue}</section>${code(12)}</div></div>`;
}
const inspectorBody = () => `${tabs(['Details', 'Insights', 'Comments']).replace(' data-region="tabs"', '')}<div class="lay-stack lay-tight">${[['Branch', 'main'], ['Commit', 'a1b2c3d'], ['Started', '2 min ago'], ['Duration', '1m 42s'], ['Trigger', 'push']].map(([k, v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join('')}</div><p class="sec">Jobs</p><div>${[['ok', 'Lint', '12s'], ['ok', 'Test', '31s'], ['ok', 'Build', '12s'], ['warn', 'Deploy', 'waiting']].map(jobRow).join('')}</div>`;

function desktop(mode, s) {
  const c = COMPOSE[mode];
  const iw = s.inspector === null ? c.iw : s.inspector ? (c.iw || 440) : 0;
  const railBtn = ([i, n, k], extra = '') => `<button type="button" class="tk-button tk-button--ghost tk-button--icon ${extra}" aria-label="${n}" data-act="nav" data-tt="${n}" data-kbd="${k || ''}">${ic(i)}</button>`;
  const html = `<header class="tk-title-bar" data-region="titlebar"><span class="lay-brand" style="width:${56 + c.tw - 28}px"><span class="tk-app-mark lay-mark">B</span><span class="heading">Buildboard</span></span>
<button type="button" class="tk-bar-item" data-act="project" data-region="switcher">${s.project}${ic('chevd', 14)}</button><button type="button" class="tk-bar-item" data-act="branch">${ic('branch', 14)}${s.branch}${ic('chevd', 14)}</button><span class="lay-grow"></span><span class="tk-bar-item"><span class="tk-app-mark lay-avatar">S</span>Sam</span></header>
<div class="tk-toolbar" data-region="toolbar"><button type="button" class="tk-button tk-button--ghost">${ic('filter', 18)}Filter</button><button type="button" class="tk-button tk-button--ghost">Sort</button><span class="tk-toolbar__spacer"></span><button type="button" class="tk-button tk-button--ghost tk-button--icon" aria-label="Actions" data-act="action" data-tt="Actions">${ic('more')}</button><button type="button" class="tk-button tk-button--secondary">Export</button><button type="button" class="tk-button tk-button--primary" data-act="run" data-region="primary">New build</button></div>
<nav class="tk-side-rail" data-region="siderail" aria-label="Tool windows">${railBtn(['builds', 'Builds', 'B'], 'is-active')}${railBtn(['search', 'Search', '/'])}${railBtn(['chat', 'Messages', 'M'])}${railBtn(['settings', 'Settings', ''])}</nav>
<aside class="tk-tool-window" data-region="toolwindow"><div class="caption muted lay-cap">BUILDS</div>${BUILDS.slice(0, 8).map((b, i) => `<div class="tk-row${i ? '' : ' is-selected'}" data-ctx="${b[0]} · ${b[1]}">${b[1]}<span class="code-sm muted lay-end">${b[6]}</span></div>`).join('')}</aside>
<main class="tk-canvas lay-canvas lay-${mode}">${canvas(mode, s)}</main>
${iw ? `<aside class="insp lay-inspector" data-region="inspector" style="width:${iw}px"><div class="lay-between"><span class="title">Build #412</span>${st('success', 'Passing')}</div>${inspectorBody()}<div class="lay-row lay-foot"><button type="button" class="tk-button tk-button--secondary">Re-run</button><button type="button" class="tk-button tk-button--ghost">Copy link</button></div></aside>` : ''}
<nav class="tk-right-rail" data-region="rightrail" aria-label="Panels">${RIGHT.map(([i, n, k]) => `<button type="button" class="tk-rail-btn lay-reset" aria-label="${n}" aria-pressed="${!!iw}" data-act="inspect" data-tt="${n}" data-kbd="${k}" data-peek="${n}">${ic(i)}${i === 'bars' ? '<span class="tk-rail-btn__dot"></span>' : ''}</button>`).join('')}</nav>
<footer class="tk-status-bar" data-region="statusbar"><span class="lay-synced">● Synced</span><span>${s.branch}</span><span>3 jobs</span><button type="button" class="tk-bar-item lay-bell" data-act="tray" data-region="bell">${ic('bell', 16)}${s.unread()} notices</button></footer>`;
  return { html, cols: `56px ${c.tw}px minmax(0,1fr)${iw ? ` ${iw}px` : ''} 56px` };
}

/* ---------- touch composition (under 640px) ---------- */
function touch(s) {
  const rows = BUILDS.slice(0, 7).map((b, i) => `<div class="mrow"${i ? '' : ' data-region="row"'} data-ctx="${b[0]} · ${b[1]}"><div class="lay-grow lay-min"><div class="control lay-rowtitle">${b[1]} · ${b[0]}</div><div class="code-sm muted">${b[6]} · ${b[4]}</div></div>${st(b[2], b[3])}<button type="button" class="tk-button tk-button--ghost tk-button--icon" aria-label="Actions for ${b[0]}" data-act="action">${ic('more')}</button></div>`).join('');
  const tab = (i, l, act, active) => `<button type="button" class="lay-tabbar__item${active ? ' is-active' : ''}"${act ? ` data-act="${act}"` : ''}>${ic(i, 22)}<span class="caption">${l}</span></button>`;
  return `<header class="tk-title-bar" data-region="titlebar"><span class="tk-app-mark lay-mark">B</span><button type="button" class="tk-bar-item lay-project" data-act="project" data-region="switcher">${s.project}${ic('chevd', 14)}</button><span class="lay-grow"></span><span class="lay-icons" data-region="barIcons">${RIGHT.map(([i, n]) => `<button type="button" class="tk-rail-btn lay-reset" aria-label="${n}" data-act="sheet-inspect">${ic(i, 22)}</button>`).join('')}<button type="button" class="tk-rail-btn lay-reset" aria-label="Notices" data-act="tray" data-region="bell">${ic('bell', 22)}${s.unread() ? '<span class="tk-rail-btn__dot"></span>' : ''}</button></span></header>
<div class="tk-tabs lay-mtabs" data-region="tabs"><span class="tk-tab is-active">All</span><span class="tk-tab">Failing</span><span class="tk-tab">Mine</span></div>
<main class="lay-mlist">${rows}</main>
<div class="lay-mact" data-region="primary"><button type="button" class="tk-button tk-button--primary tk-button--lg" data-act="run">${ic('plus', 18)}New build</button></div>
<nav class="lay-tabbar" data-region="tabbar" aria-label="Sections">${tab('builds', 'Builds', 'nav', true)}${tab('search', 'Search', 'nav')}${tab('bell', 'Notices', 'tray')}${tab('settings', 'Settings')}</nav>`;
}

/* ---------- floating layers ---------- */
const navItem = (i, label, count, current) => `<button type="button" class="tk-nav-item lay-reset${current ? ' is-current' : ''}" data-item data-choose="nav">${i ? ic(i, 18) : ''}${label}${count ? `<span class="tk-nav-item__count">${count}</span>` : ''}</button>`;
const actionItem = (i, label, key, cls = '') => `<button type="button" class="tk-action-item lay-reset ${cls}" data-item data-choose="${label}">${ic(i, 18)}${label}${key ? `<span class="tk-kbd">${key}</span>` : ''}</button>`;
const LAYERS = {
  nav: () => `<div class="tk-nav-menu"><input class="tk-input tk-nav-menu__search" placeholder="Go to…" aria-label="Go to"><div class="tk-nav-menu__group">Places</div>${NAV.map(([i, l, c], n) => navItem(i, l, c, !n)).join('')}<div class="tk-nav-menu__group">Pinned</div>${navItem('filter', 'Failed this week', '3')}</div>`,
  action: (s, ctx, isTouch) => `<div class="tk-action-menu"><div class="tk-action-menu__title">${ctx}</div>${actionItem('pencil', 'Rename', isTouch ? '' : 'F2')}${actionItem('copy', 'Copy hash', isTouch ? '' : '⌘C')}${actionItem('rerun', 'Re-run', isTouch ? '' : 'R')}<div class="tk-action-sep"></div>${actionItem('trash', 'Delete build', isTouch ? '' : '⌫', 'tk-action-item--danger')}</div>`,
  project: s => switcher('Switch project…', ['web-app', 'api-gateway', 'docs-site'], s.project, 'project'),
  branch: s => switcher('Switch branch…', ['main', 'feature/login', 'fix/cache', 'release/2.4'], s.branch, 'branch'),
  peek: (s, name) => `<div class="tk-peek"><div class="tk-peek__head">${name} ${name === 'Comments' ? st('neutral', '2 open') : st('success', 'Healthy')}</div><div class="tk-peek__stat">${name === 'Comments' ? 'Unread<b>1</b></div><div class="tk-peek__stat">Reviewers<b>2</b></div><div class="tk-peek__stat">Mentions<b>0</b>' : 'Pass rate<b>98.2%</b></div><div class="tk-peek__stat">Median build<b>42s</b></div><div class="tk-peek__stat">Flaky tests<b>2</b>'}</div><div class="tk-peek__foot">Updated 2 min ago · Click to open</div></div>`,
  tray: s => `<div class="tk-notice-tray"><div class="tk-notice-tray__handle" data-handle></div><div class="tk-notice-tray__head"><span class="heading">Notices</span>${st('neutral', `${s.unread()} unread`)}<button type="button" class="tk-button tk-button--ghost tk-button--sm" data-item data-read>Mark all read</button></div><div class="tk-notice-tray__body">${['Today', 'Earlier'].map(g => `<div class="tk-notice-tray__group">${g}</div>${s.notices.filter(n => n.g === g).map(n => `<div class="tk-notice-row${n.unread ? ' is-unread' : ''}"><span class="tk-notice-icon lay-fg-${n.kind}">${ic({ danger: 'bad', attention: 'warn', success: 'ok' }[n.kind])}</span><div><div class="tk-notice-row__title">${n.title}</div><div class="tk-notice-row__msg">${n.msg}</div></div><span class="tk-notice-row__time">${n.time}</span></div>`).join('')}`).join('')}</div></div>`,
  toast: (s, n) => `<div class="tk-toast" role="status"><span class="tk-notice-icon lay-fg-success">${ic('ok')}</span><div><div class="tk-toast__title">${n.title}</div><div class="tk-toast__msg">${n.msg}</div></div></div>`,
  inspector: () => `<div class="lay-sheetbody"><div class="lay-between"><span class="title">Build #412</span>${st('success', 'Passing')}</div>${inspectorBody()}</div>`
};
function switcher(placeholder, items, current, kind) {
  return `<div class="tk-switcher"><input class="tk-input" placeholder="${placeholder}" aria-label="${placeholder}"><div class="tk-nav-menu__group">Recent</div>${items.map(n => `<button type="button" class="tk-nav-item lay-reset${n === current ? ' is-current' : ''}" data-item data-switch="${kind}" data-value="${n}">${n}</button>`).join('')}</div>`;
}

export function createShell({ width = 1920, height = 1080, onRegion, onRender, onLayer } = {}) {
  const el = document.createElement('div');
  el.className = 'tk-root lay-shell';
  let w = width, h = height, mode = null, layer = null, timers = [], uid = 0;
  const s = {
    project: 'web-app', branch: 'main', inspector: null,
    notices: [
      { g: 'Today', kind: 'danger', title: 'Build failed on step 3', msg: 'fix/cache · 2 tests failed.', time: '13:42', unread: true },
      { g: 'Today', kind: 'attention', title: 'Review needed', msg: 'Deploy to production waits for approval.', time: '13:10', unread: true },
      { g: 'Earlier', kind: 'success', title: 'Deployed v2.4.0', msg: 'Live on all regions.', time: '10 Dec' }
    ],
    unread: () => s.notices.filter(n => n.unread).length
  };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function render() {
    close();
    el.classList.toggle('lay-touch', mode === 'touch');
    el.classList.toggle('tk-app-shell', mode !== 'touch');
    el.dataset.mode = mode;
    if (mode === 'touch') { el.style.gridTemplateColumns = ''; el.innerHTML = touch(s); }
    else { const d = desktop(mode, s); el.style.gridTemplateColumns = d.cols; el.innerHTML = d.html; }
    onRender?.();
  }
  function setSize(nw, nh = h) {
    w = nw; h = nh;
    el.style.width = `${w}px`; el.style.height = `${h}px`;
    const m = modeFor(w);
    if (m !== mode) { mode = m; s.inspector = null; render(); } else close();
  }

  /** Rectangle of a child in the shell's own (unscaled) pixels. */
  function box(node) {
    const a = el.getBoundingClientRect(), r = node.getBoundingClientRect(), k = a.width / w || 1;
    return { l: (r.left - a.left) / k, t: (r.top - a.top) / k, w: r.width / k, h: r.height / k };
  }
  function close(restore) {
    clearTimers();
    if (!layer) return;
    const { node, scrim, trigger } = layer;
    layer = null; node.remove(); scrim?.remove();
    trigger?.removeAttribute('aria-expanded');
    onLayer?.(null);
    if (restore && trigger?.isConnected) trigger.focus({ preventScroll: true });
  }
  /** Open one floating layer. Opening closes any other (spec 2.10). */
  function open(name, { trigger = null, data, keyboard = false, at } = {}) {
    close();
    const isTouch = mode === 'touch';
    if (isTouch && (name === 'peek' || name === 'tooltip')) return;
    trigger ??= el.querySelector(`[data-act="${{ toast: 'run', peek: 'inspect', tooltip: 'nav' }[name] || name}"]`);
    if (name === 'action') data ??= '#412 · main';
    if (name === 'peek') data ??= trigger?.dataset.peek || 'Insights';
    if (name === 'toast') data ??= { title: 'Build finished', msg: 'main passed in 42s.' };
    const node = document.createElement('div');
    node.className = `lay-layer lay-layer--${name}`;
    node.id = `lay-layer-${++uid}`;
    node.tabIndex = -1;
    if (name === 'tooltip') node.innerHTML = `<span class="tk-tooltip" role="tooltip">${trigger.dataset.tt}${trigger.dataset.kbd ? `<span class="tk-kbd">${trigger.dataset.kbd}</span>` : ''}</span>`;
    else node.innerHTML = LAYERS[name](s, data, isTouch);
    const sheet = isTouch && name !== 'toast';
    let scrim = null;
    if (sheet) {
      scrim = document.createElement('div'); scrim.className = 'lay-scrim'; el.append(scrim);
      node.classList.add('lay-sheet');
      if (name !== 'tray') node.insertAdjacentHTML('afterbegin', '<div class="tk-notice-tray__handle" data-handle></div>');
    }
    node.classList.add(sheet ? 'tk-anim-rise' : name === 'tray' ? 'tk-anim-rise' : 'tk-anim-pop');
    el.append(node);
    layer = { name, node, scrim, trigger: name === 'toast' ? null : trigger };
    onLayer?.(name);
    if (name !== 'tooltip' && name !== 'toast') trigger?.setAttribute('aria-expanded', 'true');
    if (!isTouch) place(name, node, trigger, at);
    if (name === 'toast') { later(close, 4000); return; }
    if (name === 'peek') node.addEventListener('pointerleave', () => later(close, 150));
    if (name === 'peek') node.addEventListener('pointerenter', clearTimers);
    if (name === 'tooltip') return;
    const first = node.querySelector('input, [data-item]');
    if (keyboard && first) first.focus({ preventScroll: true });
    else if (name !== 'peek') node.focus({ preventScroll: true });
  }
  function place(name, node, trigger, at) {
    const W = w, H = h, t = trigger ? box(trigger) : { l: W / 2, t: H / 2, w: 0, h: 0 };
    const nw = node.offsetWidth, nh = node.offsetHeight, rr = el.querySelector('.tk-right-rail');
    const right = rr ? rr.offsetWidth : 0;
    let x, y;
    const inRight = trigger?.closest('.tk-right-rail'), inLeft = trigger?.closest('.tk-side-rail');
    if (name === 'nav') { x = 64; y = t.t; }
    else if (name === 'action') { if (at) { x = at.x; y = at.y; } else { x = t.l + t.w + 4; y = t.t + t.h + 4; if (x + nw > W - 8) x = t.l + t.w - nw; } }
    else if (name === 'project' || name === 'branch') { x = t.l; y = t.t + t.h + 6; }
    else if (name === 'tooltip') { if (inRight) { x = t.l - nw - 8; y = t.t + (t.h - nh) / 2; } else if (inLeft) { x = t.l + t.w + 8; y = t.t + (t.h - nh) / 2; } else { x = t.l + t.w / 2 - nw / 2; y = t.t + t.h + 6; } }
    else if (name === 'peek') { x = t.l - nw - 10; y = t.t - 8; }
    else if (name === 'tray') { x = W - right - nw - 16; y = H - 28 - nh; }
    else { x = W - right - nw - 16; y = H - 28 - nh - 16; }
    node.style.left = `${Math.max(8, Math.min(x, W - nw - 8))}px`;
    node.style.top = `${Math.max(8, Math.min(y, H - nh - 8))}px`;
  }
  function addNotice(title, msg) {
    s.notices.unshift({ g: 'Today', kind: 'success', title, msg, time: new Date().toTimeString().slice(0, 5), unread: true });
    const bell = el.querySelector('.lay-bell');
    if (bell) bell.innerHTML = `${ic('bell', 16)}${s.unread()} notices`;
  }
  /** Toast an event; every Toast is also saved in the tray. */
  function notify(title, msg) { addNotice(title, msg); open('toast', { data: { title, msg } }); }

  function choose(item) {
    if (item.hasAttribute('data-read')) {
      s.notices.forEach(n => { n.unread = false; });
      const trigger = layer.trigger;
      const bell = el.querySelector('.lay-bell');
      if (bell) bell.innerHTML = `${ic('bell', 16)}0 notices`;
      el.querySelector('[data-region="bell"] .tk-rail-btn__dot')?.remove();
      return open('tray', { trigger });
    }
    if (item.dataset.switch) { s[item.dataset.switch] = item.dataset.value; return render(); }
    const c = item.dataset.choose;
    close(true);
    if (c === 'Re-run') notify('Build queued', 'It starts when a runner is free.');
    else if (c === 'Copy hash') notify('Copied', 'The hash is on your clipboard.');
    else if (c === 'Rename' || c === 'Delete build') notify(c === 'Rename' ? 'Renamed' : 'Build deleted', 'Example only. Nothing changed.');
  }

  el.addEventListener('click', e => {
    const inLayer = layer?.node.contains(e.target);
    if (inLayer) {
      const item = e.target.closest('[data-item]');
      if (item) choose(item);
      else if (layer.name === 'peek') { close(); s.inspector = true; render(); }
      return;
    }
    const act = e.target.closest('[data-act]');
    if (act) {
      const a = act.dataset.act, keyboard = e.detail === 0;
      if (a === 'run') return notify('Build queued', `${s.branch} starts when a runner is free.`);
      if (a === 'inspect') { s.inspector = !el.querySelector('.lay-inspector'); const label = act.getAttribute('aria-label'); render(); el.querySelector(`[data-act="inspect"][aria-label="${label}"]`)?.focus({ preventScroll: true }); return; }
      const name = a === 'sheet-inspect' ? 'inspector' : a;
      if (layer && layer.trigger === act && layer.name === name) return close(true);
      return open(name, { trigger: act, keyboard });
    }
    if (layer && layer.name !== 'toast' && layer.name !== 'tooltip') return close(true);
    if (e.target.closest('button, input')) return;
    const region = e.target.closest('[data-region]');
    if (region) onRegion?.(region.dataset.region);
  });
  el.addEventListener('contextmenu', e => {
    const row = e.target.closest('[data-ctx]'); if (!row || layer?.node.contains(e.target)) return;
    e.preventDefault();
    const a = el.getBoundingClientRect(), k = a.width / w;
    open('action', { trigger: row, data: row.dataset.ctx, at: { x: (e.clientX - a.left) / k, y: (e.clientY - a.top) / k } });
  });
  // Tooltip after 400ms, Peek after 700ms of linger. Pointer devices only; dropped on touch layouts.
  const hoverStart = (t, peek) => {
    if (mode === 'touch' || (layer && !['tooltip', 'peek', 'toast'].includes(layer.name))) return;
    clearTimers();
    if (layer?.name === 'toast') later(close, 4000);
    later(() => { open('tooltip', { trigger: t }); if (peek && t.dataset.peek) later(() => open('peek', { trigger: t }), 300); }, 400);
  };
  const hoverEnd = () => {
    if (layer?.name === 'peek') { clearTimers(); later(close, 200); }
    else if (layer?.name === 'tooltip') close();
    else if (layer?.name !== 'toast') clearTimers();
  };
  el.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const t = e.target.closest('[data-tt]'); if (t && !t.contains(e.relatedTarget)) hoverStart(t, true); });
  el.addEventListener('pointerout', e => { const t = e.target.closest('[data-tt]'); if (t && !t.contains(e.relatedTarget)) hoverEnd(); });
  el.addEventListener('focusin', e => { const t = e.target.closest('[data-tt]'); if (t && t.matches(':focus-visible') && !layer) hoverStart(t, false); });
  el.addEventListener('focusout', e => { if (e.target.closest('[data-tt]') && layer?.name === 'tooltip') close(); else if (!layer) clearTimers(); });
  // Drag the handle down to dismiss a sheet.
  el.addEventListener('pointerdown', e => {
    if (!e.target.closest('[data-handle]') || mode !== 'touch' || !layer) return;
    const node = layer.node, y0 = e.clientY, k = el.getBoundingClientRect().width / w;
    e.target.setPointerCapture(e.pointerId);
    const move = ev => { node.style.transform = `translateY(${Math.max(0, (ev.clientY - y0) / k)}px)`; };
    const up = ev => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if ((ev.clientY - y0) / k > 80) close(); else node.style.transform = ''; };
    node.classList.remove('tk-anim-rise');
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  // Esc closes; arrows move through items; Enter chooses (native button click).
  const onKey = e => {
    if (!layer) return;
    if (e.key === 'Escape') { e.preventDefault(); return close(el.contains(document.activeElement)); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && layer.node.contains(document.activeElement)) {
      const items = [...layer.node.querySelectorAll('[data-item]')]; if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement), d = e.key === 'ArrowDown' ? 1 : -1;
      items[i < 0 ? (d > 0 ? 0 : items.length - 1) : (i + d + items.length) % items.length].focus({ preventScroll: true });
    }
  };
  const outside = e => { if (layer && !el.contains(e.target) && !e.target.closest?.('[data-lay-keep]')) close(); };
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', outside);

  setSize(w, h);
  return {
    el, setSize, open, close,
    get mode() { return mode; },
    get size() { return [w, h]; },
    get openLayer() { return layer?.name || null; },
    destroy() { close(); document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', outside); el.remove(); }
  };
}
