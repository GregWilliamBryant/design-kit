# Toolkit components

Exact markup for every part of a Toolkit app. Use these class names and these words. One term means one thing.

Load order: `fonts.css`, `tokens.css`, `bundle.css`, `layout.css`, then `<script src="toolkit.js" defer>`.
`<html data-theme="dark">` and `<body class="tk-root">` (the focus ring depends on `tk-root`).
`index.html` shows everything here working together.

| File | Holds | May you edit it? |
|---|---|---|
| `tokens.css` | Every colour, space, radius, size, shadow and type role | No |
| `bundle.css` | The `tk-*` components from the spec | No |
| `scrollbar.css` | The Scrollbar for every scrolling box | Yes, tokens only |
| `layout.css` | Responsive App shell, Popover, Dialog, Sheet, Scrim, Tab bar, Table, Inspector, Empty state | Yes, tokens only |
| `toolkit.js` | Theme, layers, Sheets, Dialog, Tooltip, Peek, Toast, Notice tray, Tabs | Yes |

## Behaviour attributes (toolkit.js)

| Attribute | On | Does |
|---|---|---|
| `data-tk-open="id"` | button | Opens a floating layer (Nav menu, Action menu, Switcher, Popover, Notice tray). Sheet under 640px. |
| `data-tk-context="id"` | row | Right-click opens that Action menu at the pointer. |
| `data-tk-pane="id"` | button | Shows or hides the Tool window or Inspector. |
| `data-tk-dialog="id"` | button | Opens a `<dialog class="tk-dialog">`. |
| `data-tk-close` | button | Closes the Dialog or layer it sits in. |
| `data-tk-theme` | button | Switches Night and Day and remembers it. |
| `data-tk-toast="Title"` + `data-tk-message`, `data-tk-status` | button | Shows a Toast and files it in the Notice tray. |
| `data-tk-read` | button | Marks all notices read. |
| `data-tk-today` | group label | New notices are inserted after it. |
| `data-tk-unread`, `data-tk-unread-dot` | span | Unread count; unread dot. |
| `data-tk-select` | rows, siblings | Single selection. |
| `data-tip`, `data-kbd` | any control | Tooltip after 400ms or on keyboard focus. |
| `data-tk-peek="id"` | Right rail button | Peek after 700ms of hover. |
| `role="tablist"`, `role="tab"`, `aria-controls` | Tabs | Switches panels; arrow keys work. |
| `role="menuitem"` | menu row | The menu closes after it is chosen. |

From code: `TK.toast({status: 'danger', title: 'Build failed on step 3', message: 'View log'})`, `TK.open(id, trigger)`, `TK.close()`, `TK.setTheme('light')`.

Already handled: one layer at a time, Esc and outside click close, focus returns to the trigger, up and down arrows move through a menu.

Toasts fade after 5 seconds.

Icons are inline SVG, `viewBox="0 0 24 24"`, 20px, `fill="none" stroke="currentColor" stroke-width="1.5"`, round caps and joins, `aria-hidden="true"`. In the snippets `<svg …/>` stands for one; copy the paths from `index.html`. The set is provisional. Paths not in `index.html` are in `bible/bible.md`, Appendix E, the `P` dictionary. Two you will need:

```
Back  <path d="m15 6-6 6 6 6"/>
More  <circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>
```

## Your own script

- Load it with `defer`, after `toolkit.js`; `TK` exists by then.
- The `data-tk-*` attributes are delegated, so they work on markup you generate later.
- Do the work of a Confirm button in your own click listener on it, and keep `data-tk-close`.
- `TK.toast()` takes plain text: it cannot hold a link.
- The Notice tray is not stored: it empties on reload. Keeping 50 notices or 7 days (whichever is fewer) is your job.
- Escape user text before you put it in `innerHTML`.

## Buttons

```html
<button class="tk-button tk-button--primary">Create project</button>      <!-- one per view -->
<button class="tk-button tk-button--secondary">Export</button>
<button class="tk-button tk-button--ghost">Filter</button>
<button class="tk-button tk-button--danger">Delete branch</button>         <!-- opens a confirmation Dialog -->
<button class="tk-button tk-button--danger-confirm">Delete branch</button> <!-- Confirm button: only inside that Dialog -->
<button class="tk-button tk-button--ghost tk-button--icon" aria-label="Search" data-tip="Search" data-kbd="/"><svg …/></button>
```
Sizes: default 36px, `tk-button--sm` 28px (dense tables only), `tk-button--lg` 44px (main action of a Dialog; every control under 640px).
Keycap edge (2px ledge) on Primary, Secondary, Danger and Confirm only. Primary and Confirm are weight 600, others 500. Labels start with a verb.

## Kbd, link, code

```html
<span class="tk-kbd">⌘</span><span class="tk-kbd">K</span>
<a class="tk-link" href="/log">View log</a>
<code class="tk-code-inline">a1b2c3d</code>
<pre class="tk-code-block code-sm">git push origin main</pre>
```
Code blocks sit on the Void. Kbd is hidden under 640px.

## Text roles

```html
<h1 class="title-lg">main</h1> <h2 class="title">Recent builds</h2> <h3 class="heading">Settings</h3>
<p class="body">…</p> <p class="prose">…</p> <span class="control">…</span> <span class="notice">…</span>
<span class="label">Branch</span> <span class="caption">Updated 2 min ago</span> <span class="code">…</span> <span class="code-sm">412</span>
```
Choose by context, never by size. At most three roles in one component. One `title-lg` per view.

## Status badge and Banner

```html
<span class="tk-status tk-status--success">Passing</span>
<span class="tk-status tk-status--attention">Pending</span>
<span class="tk-status tk-status--danger">Failed</span>
<span class="tk-status tk-status--done">Merged</span>
<span class="tk-status tk-status--neutral">Draft</span>

<div class="tk-banner tk-banner--attention"><svg class="tk-notice-icon" …/><span><b>Review needed.</b> Deploy waits for approval.</span></div>
```
Always a word. Never clickable. Banner variants: `--success`, `--attention`, `--danger`; it sits at the top of the Canvas while the state lasts.

## Input

```html
<label class="tk-field"><span>Branch name</span><input class="tk-input" placeholder="feature/"></label>
```
Focus shows the Ember glow.

**Not designed: ask the owner.** Multi-line text, select, checkbox, radio, validation and error messages, required marks, the layout and width of a form with several fields, where a form opens (Canvas view, Dialog or Inspector), and where the search field for a list goes. Do not style these yourself and present it as Toolkit. Two things do follow from the spec:

- A form's main action is the view's one Primary, far right in the Toolbar. It can sit outside the form: `<button class="tk-button tk-button--primary" type="submit" form="my-form">`. Hide the view's other Primary.
- Under 640px only the Primary stays in the Toolbar, so a search field cannot live there.

## App shell

```html
<div class="tk-app-shell tk-shell">
  <header class="tk-title-bar">…</header>
  <div class="tk-toolbar" role="toolbar">…<span class="tk-toolbar__spacer"></span>…<button class="tk-button tk-button--primary">Run build</button></div>
  <nav class="tk-side-rail">…</nav>
  <aside class="tk-tool-window" id="tool-window">…</aside>
  <main class="tk-canvas">…</main>
  <aside class="tk-inspector" id="inspector">…</aside>
  <nav class="tk-right-rail">…</nav>
  <footer class="tk-status-bar">…</footer>
</div>
```
Title bar 48, Toolbar 52, Side rail 56, Tool window 280, Right rail 56, Status bar 28. The order and arrangement never change between apps.

### Title bar

```html
<header class="tk-title-bar">
  <span class="tk-app-mark" style="background:var(--signature-teal)">B</span>
  <span class="tk-signature-dot tk-desktop-only" style="background:var(--signature-teal)"></span>
  <span class="heading tk-desktop-only">Buildboard</span>
  <button class="tk-bar-item" data-tk-open="project-switcher">web-app<svg …/></button>
  <span class="tk-grow"></span>
  <span class="control">Sam</span>
</header>
```
The Signature colour appears only on the App mark and the Signature dot.
Under 640px the Title bar holds the mark, the project (a Switcher) and the bell. If your app has no projects, ask the owner what stands there.

### Toolbar
Ghost actions on the left, Icon and Secondary on the right, the Primary last. Under 640px only the Primary remains, full width above the Tab bar (with no visible Primary the Toolbar goes away). Everything else, Danger included, disappears, so repeat it in the Action menu and give the phone Title bar a button that opens it (`index.html` does). Mark menu items that only phones need with `tk-phone-only`.

### A view of one item (detail) and Back

Views swap inside the Canvas; the shell stays. Each view has one `title-lg`. Back is a Ghost Icon button, always top left. On a phone the Title bar becomes Back, the item's name, then More (from the spec's phone screen):

```html
<header class="tk-title-bar">
  <!-- hide the App mark on phones while this view is open -->
  <button class="tk-button tk-button--ghost tk-button--icon tk-phone-only" aria-label="Back"><svg …/></button>
  <span class="heading tk-phone-only">Build #412</span>
  <span class="tk-grow"></span>
  <button class="tk-button tk-button--ghost tk-button--icon tk-phone-only" aria-label="More actions" data-tk-open="action-menu"><svg …/></button>
</header>
```
To hide something on phones only while a view is open, toggle the class `tk-desktop-only` on it. `hidden` works on `tk-phone-only` elements.
On desktop the kit puts Back first in the Toolbar. The spec only says "top left": confirm with the owner.

### Side rail (Tab bar under 640px)

```html
<nav class="tk-side-rail" aria-label="Sections">
  <button class="tk-button tk-button--ghost tk-button--icon is-active" aria-current="page" aria-label="Builds" data-tip="Builds"><svg …/><span class="tk-rail-label">Builds</span></button>
</nav>
```
At most four items, so that it fits as a Tab bar. The labels show only on phones.

### Tool window and Row

```html
<aside class="tk-tool-window" id="tool-window" aria-label="Branches">
  <span class="tk-sheet__handle"></span>
  <p class="caption tk-caption-group">Branches</p>
  <button class="tk-row is-selected" data-tk-select aria-current="true">main</button>
  <button class="tk-row" data-tk-select>feature/login</button>
</aside>
```
Selected: Ember wash plus a 3px leading marker. Open or close with `data-tk-pane="tool-window"`.

### Canvas, Panel

```html
<main class="tk-canvas"><div class="tk-page">
  <div><h1 class="title-lg">main</h1><p class="body tk-soft">Every push runs the full suite.</p></div>
  <div class="tk-panels">
    <section class="tk-panel"><div class="tk-panel__head"><h2 class="heading">Tests</h2><span class="tk-status tk-status--success">Passing</span></div><p class="code-sm tk-muted">412 passed · 0 failed</p></section>
  </div>
</div></main>
```
A Panel is flat: `border-subtle`, no shadow, no ledge. `tk-panels` adds columns as the screen widens. `tk-columns` puts two sections side by side from 1700px.

### Table

```html
<table class="tk-table tk-table--stack">
  <thead><tr><th scope="col">Build</th><th scope="col">Commit</th><th scope="col">Status</th></tr></thead>
  <tbody><tr class="is-selected"><td>main · #412</td><td class="tk-mono">a1b2c3d</td><td class="tk-status-cell"><span class="tk-status tk-status--success">Passing</span></td></tr></tbody>
</table>
```
When a row opens something, put its title in `<button class="tk-cell-action">` in the first cell. The whole row is then clickable, with a hover fill, and works from the keyboard. This is the kit's choice; the spec does not say. `is-selected` marks a selection, not a link.

Mono for hashes, numbers and durations. `tk-table--stack` turns each row into a 72px touch row under 640px: the first cell is the title, `tk-status-cell` sits right.

### Tabs

```html
<div class="tk-tabs" role="tablist">
  <button class="tk-tab is-active" role="tab" id="tab-all" aria-selected="true" aria-controls="panel-all">All</button>
  <button class="tk-tab" role="tab" id="tab-mine" aria-selected="false" aria-controls="panel-mine" tabindex="-1">Mine</button>
</div>
<div id="panel-all" role="tabpanel" aria-labelledby="tab-all">…</div>
```

### Empty state

```html
<div class="tk-empty"><p class="body">No builds yet. Push a commit to start one.</p><button class="tk-button tk-button--secondary">Connect repository</button></div>
```
`body` text and one action.

### Scrollbar

Load `scrollbar.css` after `bundle.css`. Every scrolling box then gets the Toolkit Scrollbar with no class: a thin `border-strong` thumb, no track, `text-muted` while the pointer is over the box. Do not draw a custom one and do not hide it (the Canvas board is the exception: it uses a minimap).

### Right rail and Inspector

Both are optional. Leave them out if the app has nothing to say about a selection.

```html
<aside class="tk-inspector" id="inspector" aria-label="Inspector">
  <span class="tk-sheet__handle"></span>
  <div class="tk-inspector__head"><h2 class="heading">Build #412</h2><button class="tk-button tk-button--ghost tk-button--icon" aria-label="Close Inspector" data-tk-pane="inspector"><svg …/></button></div>
  <p class="tk-kv notice">Commit<b>a1b2c3d</b></p>
</aside>
<nav class="tk-right-rail">
  <button class="tk-rail-btn" aria-label="Insights" data-tk-peek="insights-peek" data-tk-pane="inspector"><svg …/><span class="tk-rail-btn__dot"></span></button>
</nav>
```
At most five icons. Hover: Tooltip (`data-tip`) or Peek (`data-tk-peek`). Click: Inspector. A dot means something changed. Under 640px the icons move to the Title bar (`tk-rail-btn tk-phone-only`).

### Status bar

```html
<footer class="tk-status-bar">
  <span style="color:var(--success-fg)">● Synced</span><span>main</span><span class="tk-grow"></span>
  <button class="tk-bar-item" data-tk-open="notice-tray">Notices <span class="tk-count" data-tk-unread>0</span></button>
</footer>
```
Hidden under 640px: put a bell in the Title bar.

## Floating layers

One at a time. Only a Dialog sits above another layer. Place these outside the shell, `hidden`, with `tk-layer`.

| Layer | Holds | Never holds |
|---|---|---|
| Nav menu (left, 264px) | Places (nouns), search first | Actions, forms |
| Action menu (right, 232px) | Actions (verbs), Danger last | Navigation |
| Switcher (top, 300px) | Objects of one type, search, recents | Mixed types, actions |
| Popover | A small form anchored to a control | Places or history |
| Tooltip | A name and shortcut, one line | Sentences, links |
| Peek (260px) | 1 status, up to 3 figures, freshness | Inputs, buttons, lists |
| Notice tray (360px) | Event history, newest first | Current states (use a Banner) |
| Toast (360px) | One event that just happened | Errors that need action |

### Nav menu

```html
<div id="nav-menu" class="tk-nav-menu tk-layer" role="menu" aria-label="Go to" hidden>
  <span class="tk-sheet__handle"></span>
  <input class="tk-input tk-nav-menu__search" placeholder="Go to…" aria-label="Go to" autofocus>
  <button class="tk-nav-item is-current" role="menuitem"><svg …/>Builds<span class="tk-nav-item__count">128</span></button>
  <p class="tk-nav-menu__group">Pinned</p>
  <button class="tk-nav-item" role="menuitem"><svg …/>release/2.4</button>
</div>
```

### Action menu

```html
<div id="action-menu" class="tk-action-menu tk-layer" role="menu" aria-label="Actions" hidden>
  <span class="tk-sheet__handle"></span>
  <p class="tk-action-menu__title">main · a1b2c3d</p>
  <button class="tk-action-item" role="menuitem"><svg …/>Rename<span class="tk-kbd">F2</span></button>
  <button class="tk-action-item" role="menuitemcheckbox" aria-checked="true"><span class="tk-action-item__check"><svg …/></span>Watch builds</button>
  <div class="tk-action-sep" role="separator"></div>
  <button class="tk-action-item tk-action-item--danger" role="menuitem" data-tk-dialog="delete-dialog"><svg …/>Delete branch<span class="tk-kbd">⌫</span></button>
</div>
```
The Kbd text only documents a shortcut: wire the key yourself. Submenus are not implemented in `toolkit.js`.

### Switcher

```html
<div id="project-switcher" class="tk-switcher tk-layer" aria-label="Switch project" hidden>
  <span class="tk-sheet__handle"></span>
  <input class="tk-input" placeholder="Switch project…" aria-label="Switch project" autofocus>
  <p class="tk-nav-menu__group">Recent</p>
  <button class="tk-nav-item is-current" role="menuitem">web-app</button>
  <button class="tk-nav-item" role="menuitem">api-gateway</button>
</div>
```
Filtering the list as you type is your app's job.

### Popover

```html
<div id="filter-popover" class="tk-popover tk-layer" aria-label="Filter builds" hidden>
  <span class="tk-sheet__handle"></span>
  <label class="tk-field"><span>Branch name</span><input class="tk-input" autofocus></label>
  <button class="tk-button tk-button--secondary" data-tk-close>Apply filter</button>
</div>
```

### Tooltip and Peek

```html
<button class="tk-rail-btn" aria-label="Details" data-tip="Details" data-kbd="I"><svg …/></button>

<div id="insights-peek" class="tk-peek" hidden>
  <div class="tk-peek__head">Insights <span class="tk-status tk-status--success">Healthy</span></div>
  <div class="tk-peek__stat">Pass rate<b>98.2%</b></div>
  <div class="tk-peek__foot">Updated 2 min ago · Click to open</div>
</div>
```
The Tooltip element (`tk-tooltip`) is created by `toolkit.js`. Both are dropped on touch, so never put information only there.

### Notice tray

```html
<div id="notice-tray" class="tk-notice-tray tk-layer" aria-label="Notices" hidden>
  <div class="tk-notice-tray__handle"></div>
  <div class="tk-notice-tray__head"><h2 class="heading">Notices</h2><button class="tk-button tk-button--ghost tk-button--sm" data-tk-read>Mark all read</button></div>
  <div class="tk-notice-tray__body">
    <p class="tk-notice-tray__group" data-tk-today>Today</p>
    <div class="tk-notice-row is-unread">
      <span style="color:var(--danger-fg)" role="img" aria-label="Failed"><svg class="tk-notice-icon" …/></span>
      <div><div class="tk-notice-row__title">Build failed on step 3</div><div class="tk-notice-row__msg">2 tests failed. <a class="tk-link" href="#">View log</a></div></div>
      <span class="tk-notice-row__time">13:42</span>
    </div>
    <p class="tk-notice-tray__group">Earlier</p>
  </div>
</div>
```
At most one link per notice. Under 640px it fills 80% of the height.

### Toast

```html
<div class="tk-toast" role="status"><span style="color:var(--success-fg)"><svg class="tk-notice-icon" …/></span><div><div class="tk-toast__title">Build finished</div><div class="tk-toast__msg">main passed in 42s.</div></div></div>
```
Use `TK.toast()`. It fades after 4 seconds and is always saved in the Notice tray.

### Dialog (and Confirm button)

```html
<dialog id="delete-dialog" class="tk-dialog" aria-labelledby="delete-title">
  <h2 class="title" id="delete-title">Delete branch?</h2>
  <p class="body tk-soft">fix/cache is removed for everyone. You cannot undo this.</p>
  <div class="tk-dialog__actions">
    <button class="tk-button tk-button--ghost tk-button--lg" data-tk-close autofocus>Keep branch</button>
    <button class="tk-button tk-button--danger-confirm tk-button--lg" data-tk-close>Delete branch</button>
  </div>
</dialog>
```
The only place a solid red button appears.

### Sheet and Scrim
A Sheet is a Dialog that slides from an edge. You do not write separate markup: under 640px `toolkit.js` turns menus, Switchers, Popovers, the Tool window and the Inspector into bottom Sheets (radius 16, 48px rows) over a Scrim (`tk-scrim`, Void at 62%). Keep the `<span class="tk-sheet__handle"></span>` as their first child.

## States, motion and devices

- Hover: `surface-hover`. Selected: `accent-subtle` wash with a 3px `accent-strong` marker (rows) or 2px underline (Tabs).
- Focus: 2px `focus-ring`, 2px offset. Never remove it. Disabled: use the `disabled` attribute.
- Motion: 80ms key press, 120ms hover, 180ms `tk-anim-pop`, 220ms `tk-anim-rise`; none under reduced motion.

| Width | What changes |
|---|---|
| under 640px | Title bar 56. Side rail becomes a 64px Tab bar. 44px controls. Rows 72px. Layers, Tool window and Inspector become Sheets. No Kbd, Tooltip or Peek. |
| 640 to 1099px | Tool window and Inspector float over the Canvas. |
| 1100px and up | Full App shell. |
| 1700px and up | `tk-columns` splits in two. Canvas padding 32px. |
| 2560px and up | Inspector open (440px), Tool window 300px. |
| 3600px and up | Tool window 320px, Inspector 480px. Controls stay 36px. |
