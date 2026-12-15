# Handbook-only patterns, for the owner to approve

Toolkit does not define these. The Handbook or the kit needed them. Each is built from tokens. Say yes (and it moves into the Bible), change, or remove.

## In the Handbook app

| Pattern | Where | What it is |
|---|---|---|
| Explore / Both / Reference switch | Tool window | A three-way segmented control: see the design, read it, or both side by side. |
| Reference pane | Right of the Canvas | A second reading column in Both mode. Not an Inspector: it shows the written spec for what you are looking at. |
| Category map | `#/map` | A pan and zoom map of all topics, with tiles, dotted paths, area tabs, edge signs and more detail as you zoom in. |
| Minimap | Map and Landscape | A small overview with the visible area marked; click to jump. |
| Landscape, row navigator and Tour | `#/landscape` | Pan and zoom over the 15 boards, jump by row, step through callouts. |
| Screen layout lab | `#/layouts` | Device frames with a live shell and callouts. |
| Breadcrumbs | Title bar | Where you are, after the app name. |
| Style Bible button | Title bar, top right | Required by spec 5.7; a Secondary button that opens the Reference. |
| Trainer answer buttons | `#/learn` | Secondary buttons with a number Kbd; picture answers are large keys. Right and wrong answers recolour the key with Success and Danger, always with a word in the result. |
| Progress bar | `#/learn` | A 4px `accent` bar on `surface-sunken`. A second peach fill beside the Primary. |
| Flashcard | `#/learn` | A Panel that reveals its answer. |
| File list and live preview | `#/agents` | A bordered list of files with an inline source viewer, and the starter scaled inside a frame. |
| Display type at 28px | `#/learn` | `title-lg` size used for the word being asked, under the page title. Spec 2.4 says one `title-lg` per view. |
| Handbook Signature | App mark | `signature-mauve`, as the build brief proposes. Not yet confirmed. |

## In the kit (`kit/layout.css`, `kit/toolkit.js`)

The Bible describes these parts, but the original `bundle.css` has no class for them. The names and details below are new.

| Class | Built from | Decision made that the Bible does not make |
|---|---|---|
| `tk-dialog` | 2.10, 3.4 | Width 440, padding 24, actions bottom right, backdrop click cancels. |
| `tk-popover` | 3.4 | Width 280, padding 16. |
| Sheet (`is-sheet`, `tk-sheet__handle`) | 2.9 | Max height 80%. Menus, Switcher, Popover, Tool window and Inspector all become Sheets on touch. |
| `tk-scrim` | 2.9 (Void 62%) | In Day, Void is light, so the Scrim is a pale wash. Should Day use a darker one? |
| `tk-table`, `tk-table--stack` | Canvas `board.css` | Rows stack into 72px touch rows under 640px. |
| `tk-inspector`, `tk-kv` | 4.6 screens | Same width as the Tool window; 440 and 480 on ultrawide and 4K. |
| `tk-empty` | 3.4 | Centred, padding 48. |
| `tk-shell`, `tk-panels`, `tk-columns`, `tk-page` | 2.9 | Breakpoints at 640, 1100, 1700, 2560 and 3600px. |
| Tab bar (the Side rail restyled) | 2.9 | Items: Builds, Branches, Go to, Settings; the bell sits in the Title bar. The phone board shows Builds, Search, Notices, Settings. |
| `tk-phone-only`, `tk-desktop-only` | | Helpers. |
| Toolbar on phones | 4.6 | Only the Primary stays, as a bar above the Tab bar. Other actions must also be in a menu. |

## Added during review (for approval)
- Map overview cards (whole territory with topic names on first view).
- Phone Tab bar "More" item holding Boards, Learn the words and For agents.
- Title bar button that opens the contents panel on narrow screens.
- "Skip to content" link.
- "Both" mode stacks design above reference at 900px and below.
- Agent kit: `tk-cell-action` (clickable table row), phone More button repeating Toolbar actions, Toolbar hidden on phones with no Primary, Back first in the Toolbar on desktop.
- Scrollbar (`assets/css/scrollbar.css`, topic `scrollbar`): the spec only says the Canvas has no native bar. Thin `border-strong` thumb, no track, `text-muted` while the box is hovered, using standard `scrollbar-width` and `scrollbar-color` and existing tokens. Approve, or tell me the look you want.
