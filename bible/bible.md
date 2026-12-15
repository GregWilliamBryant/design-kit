# TOOLKIT HANDBOOK: MASTER SPECIFICATION
## The Style Bible and the Build Brief, in one plain-text file

Version: 1.0 · Written 14 Dec 2026 · Owner: the person who commissioned Toolkit (UK, Europe/London)
Sources merged into this file: **Toolkit** 0.3.0 (original, Cream and Espresso), **Toolkit Night** 0.3.0 (dark-first clone), **Toolkit Canvas** (15-board pan-and-zoom canvas). Everything of value from all three is in here. Nothing is summarised away: token tables, full CSS, vocabulary, markup, screen blueprints, callouts and the generator source are all included as appendices.

---

## 0.1 READ THIS FIRST

### What this file is for
This file has two jobs.

1. **It is the Style Bible.** It is the complete, authoritative, text-only description of the Toolkit visual design language. An AI agent (or a human) that reads it should be able to build any of the owner's apps so that it looks and behaves exactly as designed.
2. **It is the Build Brief** for a small web app called the **Toolkit Handbook**. The Handbook is NOT one of the owner's apps. It is the app that DISPLAYS and MANAGES the style guide and design system. It turns this specification into:
   - a **Landscape**: one huge navigable canvas that scrolls in four directions (and zooms), containing every board and every example screen, with clickable pins, callouts and "more info" links;
   - dedicated **Topic pages**, one for every topic, opened by clicking things on the Landscape;
   - the **Style Bible** view: the full written guide, opened from a button that is always visible in the top-right corner of the app;
   - all of it in plain HTML, CSS and JavaScript, **self-hosted** (no CDN, no build step, no framework), and **styled in Toolkit Night itself** (the Handbook dogfoods the design language it documents).

### Precedence: which source wins
When two sources disagree, use this order. **The last one built is king.**

1. **Toolkit Canvas** (the 15-board canvas, built last). It wins every style decision.
2. **Toolkit Night** (dark-first clone). Wins where the Canvas is silent.
3. **Toolkit** (original, Cream and Espresso). Legacy. Use it only where both of the above are silent. Its theme names (Cream, Espresso) and its Dark/Light order are superseded by Night (default) and Day.

Where the original Toolkit had a rule that the later two do not contradict, the rule still stands (for example the writing rules, the status words, the floating layer data types). They are included in full below.

### The ready-to-paste prompt for Claude Code
Paste this as the first message, with this file in the project folder:

```
Read TOOLKIT-HANDBOOK-MASTER-SPEC.md completely before writing any code. It is both the style bible and the build brief.
Build the Toolkit Handbook exactly as Part 5 describes: a plain HTML/CSS/JS, self-hosted, no-build web app that shows the design language as (1) a four-direction pan-and-zoom Landscape of boards and annotated screens, (2) dedicated clickable Topic pages, and (3) a Style Bible view opened from a button fixed in the top-right corner.
The Handbook's own interface must be built in Toolkit Night using the CSS in Appendix A and B. Where anything conflicts, Toolkit Canvas decisions win, then Toolkit Night, then original Toolkit.
Work in the phases in Part 5.12 and stop after each phase to show me. Do not invent style. If the spec is silent, ask me.
```

### How to read this file
- Part 1: what the owner wants, their standing preferences, and the history of decisions.
- Part 2: THE BIBLE. The rules of the style, in plain words with the numbers.
- Part 3: Vocabulary and components, with the exact markup for each term.
- Part 4: Screens and the Canvas: every board, every screen, every callout, and how callouts work.
- Part 5: THE BUILD BRIEF for the Handbook web app.
- Part 6: The content model: every topic page that must exist.
- Part 7: Acceptance checklist and update workflow.
- Appendices: tokens, CSS, source code of the generators, the interactive reference shell, changelogs, legacy docs.

### Words used in this file
- **Toolkit**: the shared design language for the owner's family of web apps.
- **Night / Day**: the dark theme (default, designed first) and the light theme (fallback).
- **Handbook**: the web app to build (this brief).
- **Landscape**: the huge pan-and-zoom canvas view inside the Handbook.
- **Board**: one framed sheet on the Landscape (a design sheet, a vocabulary sheet or an annotated screen).
- **Topic page**: a dedicated page for one topic, opened from the Landscape or the Bible.
- **Bible**: the written style guide. Also the name of the view that shows it.
- **Callout**: a numbered pin on an example screen plus a card in the margin that explains that part of the UI using Toolkit vocabulary.
# PART 1: INTENT, PREFERENCES AND HISTORY

## 1.1 What the owner wants
- A **visual design language for web-based sites that operate as apps**, with a **clear vocabulary**, reused across all the owner's promoted apps.
- It must be **documented** and **updatable progressively over time**, and usable to **iterate the design with AI**.
- It is a **visual reference first** and a **written record second**. The owner wants to see the design (explore it, zoom in on details) and agents must be able to read it to build apps.
- The owner is **not building an app**. They are building the thing that **displays the managed style guide and display system**.
- The final result must be a **web app in basic HTML and JavaScript** that the owner can navigate to, to view the design.
- The latest design (**Toolkit Canvas**) is king for every style decision.
- Required in the Handbook (said directly by the owner):
  - A navigable landscape the owner can **scroll in four directions** (touch and trackpad friendly, "I can naturally move around it in two dimensions, zoom in on details and explore").
  - **Clicking topics** opens **dedicated pages** for specific topics ("more info" pages).
  - The **final style guide is also on the canvas** as clickable more-info pages.
  - A **Style Bible button in the top-right** that the owner can click at any time.
  - A **"bible" as well as the "sprawling clickable storybook"**, so **agents can learn how to build the apps** and the owner can **visualise the core design and iterate on it**.
  - **Self-hosted style**: the Handbook is hosted by the owner and is itself styled with the design language.
- Example screens at **standard mobile, 1080p, ultrawide and 4K**, with **callouts in the design language** that explain the example UI, "so I can use it for reference".

## 1.2 Owner's standing preferences (apply to the Handbook UI and to every future change)
1. **Calm and precise.** Feels like a developer tool, warm like a cappuccino.
2. **Cappuccino palette, peach accent.** Warm espresso and cream surfaces plus a bright peach (Ember) that "pops a little more". Avoid the generic current blue trend. The first blue/Catppuccin draft was rejected as "ugly" and "lost".
3. **Some JetBrains style** (density, mono for code and numbers) and **GitHub-style status colours** (green, yellow, red, mauve with words).
4. **Dark first.** Night is the default and is designed first. Day exists as a fallback. Both themes are always supported.
5. **Roomier than a typical dev tool.**
6. **Structure around buttons: the Keycap edge.** A 2px ledge on pressable buttons ("something clever", "extra edge on one side").
7. **Visual over words.** Pattern for every definition: **one thin line of description, then a large image or live mock, then the next item.** Never walls of text. Every vocabulary definition must have an image. Show inline examples near the start; put theory later.
8. **Two different designs for the two floating menus**, with defined data types: Nav menu (left, places) and Action menu (right, actions). Plus hover behaviour on the right rail icons, hover behaviour on the top bar, and a bottom rollout for notices.
9. **Plain British English, sentence case**, verb-first buttons, no emoji.
10. **Touch-friendly navigation** in the Handbook: pan and zoom feel natural on a phone, tablet, trackpad and mouse.
11. **Do not miss a beat.** All the style information in the three assets is valuable. Do not drop details.

## 1.3 The three assets and what each contributed

### Asset 1: Toolkit (original, 0.1.0 to 0.3.0)
- First draft of the core vocabulary and style guide (Catppuccin Latte/Mocha, blue accent). Rejected.
- Rebuilt visual-first with the **Cappuccino** palette (themes Cream and Espresso), peach accent, **keycap edge**, outlined Danger button, Signatures (mauve, teal, pink, blue), yellower Attention colour.
- Added **floating layers**: Nav menu, Action menu, Right rail hover (Tooltip then Peek), Title bar hover (lift, Switcher), Notice tray, Kbd keycaps; plus an interactive Live shell.

### Asset 2: Toolkit Night (0.1.0 to 0.3.0)
- Cloned from Toolkit 0.3.0 and made **dark-first**. Night is the default theme, listed first. Day is the light fallback (renamed from Espresso/Cream).
- **Night vocabulary:** depth layers **Void, Deck, Floor, Lift, Float**; **Edge light**; **Ember** and **Ember glow**; **Signal** (Go, Wait, Stop, Done) and **Signal glow**; **Ink** (Bright, Soft, Dim, Off).
- New tokens `edge-light`, `glow-ember`, `glow-signal`. Menus, Peeks, Switchers, Toasts and the Notice tray carry Edge light. Primary buttons glow on hover. Inputs glow on focus.
- Vocabulary pages with 23 numbered items, each a short line plus a large mock.
- Open question recorded: whether Lift and Float need a clearer visual gap (they currently look very close).

### Asset 3: Toolkit Canvas (the king)
- One huge pan-and-zoom canvas of 15 boards: 4 Language boards, 3 Vocabulary boards, 3 phone screens, 2 x 1080p screens, 1 ultrawide screen, 2 x 4K screens.
- Introduced the **Callout system** (numbered Ember pins, leader lines, cards in the margins naming the Vocabulary term, its layer and its tokens).
- Introduced **responsive and touch variants** (phone: Title bar 56, bottom Tab bar, 72px rows, bottom Action sheet, full-width Notice tray, scrim), the **Inspector** region as drawn, the plain **Table** style, and the rules for wide screens ("wide screens add columns, never bigger controls").
- Introduced the **canonical outline icon set** (provisional) and the **Day vs Night** comparison board.
- Defined the example application used in every screen: **"Buildboard"**, a build/pipeline dashboard (placeholder data).

## 1.4 History of decisions (chronological, with the owner's reasons)
1. Named the language **Toolkit**. Feel **Calm and precise**. Themes **light and dark**. Accent inspired by cappuccino; JetBrains style; GitHub status colours.
2. Fonts **IBM Plex Sans** (proportional, words) and **JetBrains Mono** (monospaced, code and numbers). The owner asked whether they were monospaced: Plex Sans is not; JetBrains Mono is.
3. Wanted a **vocabulary of font roles by context**: code examples, buttons, explained text, notifications, storytelling. Result: 11 text roles.
4. **Roomier** density. Controls 36px default, 44px touch.
5. After the first build: "ugly", "show way more inline examples near the start and break out theory later", "design style feels lost with current blue trends". Result: visual-first rebuild, peach accent, Cappuccino palette.
6. "Something that pops a little more and slightly more structure around buttons like maybe extra edge on one side". Result: bright peach plus **Keycap edge**.
7. "Add floating menus left and right, different design, define the data types; hovering right side icon, hovering top bar, bottom window rollout for notices." Result: Nav menu, Action menu, Right rail Tooltip/Peek, Title bar lift/Switcher, Notice tray.
8. "Make a clone and do a far more visual version with vocabulary focusing on dark mode." Result: **Toolkit Night**.
9. "It needs to be item described, image/mock of item, describe next, mock image..." and repeated frustration at walls of text. Result: every Vocabulary item is a short line then its image, inside the written pages themselves.
10. "Third clone: one large scrolling canvas with everything on it plus example screens at standard mobile, 1080p, ultrawide and 4K; touch-friendly two-dimensional movement; use the design language to make callouts." Result: **Toolkit Canvas**.
11. "Now it needs to be a web app, basic HTML and JavaScript. The final style guide is also on the canvas as clickable more-info pages, with a Style Bible button top-right. Self-hosted style." Result: this brief.

## 1.5 Open questions the owner has not yet decided (do not decide silently)
- Lift versus Float: should they get a clearer visual gap? (Both use `surface-raised`; Float adds `shadow-popover` and Edge light.)
- Final icon set. A provisional outline set (Appendix E, `P` dictionary) is used in the Canvas.
- Forms, data tables beyond the plain Table, empty and loading states, motion detail.
- Whether `prose` uses a serif.
- The Handbook's own Signature colour. This brief proposes `signature-mauve` (never blue). Confirm with the owner.
- Which Signature colour each app built in the language uses (one per app: `signature-mauve`, `-teal`, `-pink` or `-blue`).
- What the phone Title bar shows in an app without projects, and where Back sits on desktop.
- Whether 28px controls are also for secondary Toolbar actions (this file says both).
- Anything else this file does not say: ask the owner, and list it in your delivery report.
# PART 2: THE STYLE BIBLE

Authoritative rules. Canvas > Night > original Toolkit. Numbers are exact. Never hard-code a hex value in an app: use tokens. Every colour token has both a Night (dark) and a Day (light) value.

## 2.1 Principles (the five rules of the look)
1. **Night first, quiet by default.** Design in Night, check in Day. Neutral surfaces carry the app; colour carries meaning. A resting screen shows one peach fill at most: the Primary button.
2. **Nearer is lighter.** Depth in Night is shown by lightness plus a 1px Edge light, not heavy shadow. Five named layers: Void, Deck, Floor, Lift, Float.
3. **Peach (Ember) is for doing.** It fills the one Primary button, marks the selected item and colours links. If everything is peach, nothing is. Peach is the only glow.
4. **Buttons are keys.** Pressable buttons sit on a 2px Keycap edge. A ledge always means "press me". Never put a keycap on anything you cannot press.
5. **Status is a word plus a colour.** Go, Wait, Stop, Done. Never colour alone. Attention is yellow, never peach, so a warning never looks like an action.
6. **Precise, with room.** 4px grid. Controls 36px. Give content room before adding density. Wide screens add columns, never bigger controls.
7. **One name, one thing.** Use the Vocabulary terms in UI copy, code and prompts. Never a synonym (never "card", "modal", "drawer", "dropdown").
8. **Same skeleton, different Signature.** Every app shares the App shell. Only the Signature colour differs (mark and Title bar dot only).
9. **Visual first, in documentation too.** One short line, then the image, then the next item.

## 2.2 Themes
Night (id `dark`) is the default and is listed first. Day (id `light`) is the fallback. Set `data-theme="dark"` or `"light"` on the root (`.tk-root` or `<html>`). Dark tokens are on `:root, [data-theme="dark"]`; light on `[data-theme="light"]`. Respect `prefers-color-scheme` only for the first visit; then store the choice (localStorage, try/catch).

## 2.3 Colour tokens (both themes)

| Token | Night (dark) | Day (light) | Use |
|---|---|---|---|
| `surface-base` | `#1f1b19` | `#f6f1ea` | Cream / espresso. The Canvas: behind documents, lists and editors. Default page background. |
| `surface-chrome` | `#181513` | `#eee7dd` | App Chrome: Title bar, Toolbar, Side rail, Tool window headers, Status bar. |
| `surface-sunken` | `#120f0e` | `#e5dccf` | Wells: code blocks, gutters, the empty area of the Side rail. |
| `surface-raised` | `#29231f` | `#fcfaf6` | Floating layers: Popovers, Menus, Dialogs, Toasts. Always with shadow-popover. |
| `surface-hover` | `#2f2824` | `#e9e1d5` | Hover fill for rows, Tabs, Icon buttons and Ghost buttons. |
| `border-subtle` | `#352e2a` | `#d9cfc1` | Hairline dividers between Panels, rows and Chrome regions. Decorative only. |
| `border-strong` | `#857769` | `#827365` | Edges of controls that must be seen: Inputs, Checkboxes, Secondary buttons. 3:1 on every surface. |
| `text-primary` | `#ede3d9` | `#4a3e35` | Titles, body copy and values on every surface-* token. |
| `text-secondary` | `#d2c5b8` | `#5c4f44` | Supporting copy, inactive Tabs, table headers on every surface-* token. |
| `text-muted` | `#b8aa9c` | `#665848` | Hints, timestamps, placeholders and Status bar items on every surface-* token. |
| `text-disabled` | `#6e6259` | `#a3968a` | Disabled labels only (exempt from contrast). Never for information. |
| `accent` | `#fa9d5f` | `#f28a4a` | Toolkit peach: Primary button fill, progress fills, the app's one loud colour. Text on it uses on-accent. |
| `accent-hover` | `#fcb17f` | `#f59c63` | Hover fill for anything filled with accent (lighter: the key lifts). |
| `accent-edge` | `#b85c22` | `#b9500e` | The keycap edge: 2px ledge under Primary buttons and the app mark. Removed when pressed. |
| `on-accent` | `#1a120d` | `#2a1b12` | Espresso text and icons on accent and accent-hover. |
| `accent-strong` | `#fa9d5f` | `#b9500e` | Thin accent marks on surfaces: active Tab underline, selected-row marker, Side rail marker, checkbox ticks. 3:1 on every surface. |
| `accent-text` | `#fa9d5f` | `#9c440c` | Links and accent text on every surface-* token. |
| `accent-subtle` | `#40291b` | `#f9dcc6` | Selected rows and items, current Tab fill. Text on it stays text-primary. |
| `focus-ring` | `{accent-strong}` | `{accent-strong}` | 2px solid focus outline, 2px offset, on every focusable element. 3:1 on every surface. |
| `success-fg` | `#a6e3a1` | `#246518` | Success (GitHub-style): passing, online, saved. Text and icons on surface-* and success-subtle. |
| `success-subtle` | `#21301f` | `#d9ebcf` | Success Status badge and Banner fill. |
| `attention-fg` | `#f9e2af` | `#6e5200` | Attention: pending, review, warning. Yellow, never peach. Text on surface-* and attention-subtle. |
| `attention-subtle` | `#363019` | `#f1e6bd` | Attention Status badge and Banner fill. |
| `danger-fg` | `#f38ba8` | `#b80d32` | Danger: failed, error, destructive. Text, icons and the Danger button outline on surface-* and danger-subtle. |
| `danger-subtle` | `#3d2328` | `#f6d6d9` | Danger Status badge and Banner fill; hover of destructive Menu items. |
| `danger` | `#f38ba8` | `#c40e35` | Solid fill of the confirming Danger button inside a Dialog only. |
| `on-danger` | `#120f0e` | `#ffffff` | Text on danger fills. |
| `done-fg` | `#cba6f7` | `#7429d6` | Done: merged, archived, closed. Text and icons on surface-* and done-subtle. |
| `done-subtle` | `#30263d` | `#e9dcf7` | Done Status badge fill. |
| `neutral-subtle` | `#2f2824` | `#e5dccf` | Neutral Status badge fill (draft, idle). Text uses text-secondary. |
| `signature-mauve` | `#cba6f7` | `#8839ef` | App Signature option: the app mark and Title bar dot only. Never status or actions. |
| `signature-teal` | `#94e2d5` | `#127c82` | App Signature option: mark and Title bar dot only. |
| `signature-pink` | `#f5c2e7` | `#b6458f` | App Signature option: mark and Title bar dot only. |
| `signature-blue` | `#89b4fa` | `#1e66f5` | App Signature option: mark and Title bar dot only. |

### Colour decisions in plain words
- **Depth layers** (token → name): `surface-sunken` = **Void** (wells, code, scrim base); `surface-chrome` = **Deck** (Title bar, Toolbar, Side rail, Tool window header, Status bar, Nav menu); `surface-base` = **Floor** (Canvas, Panels); `surface-raised` = **Lift** (Secondary buttons, Popovers, Menus, Dialogs, Toasts); **Float** = `surface-raised` + `shadow-popover` + `edge-light` (anything that floats above content). `surface-hover` is the hover fill. Never skip two layers when nesting.
- **Ember** (peach accent): Night `#fa9d5f`, Day `#f28a4a`. `accent` = bright fill with `on-accent` espresso text. `accent-hover` lighter (the key lifts). `accent-edge` = the keycap ledge. `accent-strong` = thin marks and focus ring. `accent-text` = links (underlined). `accent-subtle` = selection wash.
- **Signal**: `success-*` green (Go), `attention-*` yellow (Wait), `danger-*` red (Stop), `done-*` mauve (Done), `neutral-subtle` for draft/idle. `-fg` for text and icons, `-subtle` for fills. Words (GitHub vocabulary): Success: Passing, Online, Saved. Attention: Pending, Review, Warning. Danger: Failed, Error, Delete. Done: Merged, Archived, Completed. Neutral: Draft, Idle, Unknown.
- **Ink** (text): `text-primary` Bright, `text-secondary` Soft, `text-muted` Dim, `text-disabled` Off (disabled labels only). Never pure white.
- **Red vs peach:** the Danger button is outlined in `danger-fg` with its own red keycap. The solid red `danger` fill (`--danger-confirm`) appears only on the confirm button inside a Dialog. It is the only solid red in Toolkit.
- **Lines:** `border-subtle` dividers; `border-strong` control edges and the Secondary keycap.
- **Signatures** (one per app, only on the App mark and Title bar dot, plus marketing): `signature-mauve`, `signature-teal`, `signature-pink`, `signature-blue`. `signature-peach` and `signature-sapphire` were removed.
- **Contrast** (verified with `scripts/tokens.py`, `fails: 0`): all text and status pairs at least 4.5:1; controls, borders and focus ring at least 3:1, in both themes. Re-run after any token change.

## 2.4 Typography

Families: sans = `"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif`; mono = `"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace`.

Load from Google Fonts normally, but the self-hosted Handbook must bundle the woff2 files locally (see Part 5): IBM Plex Sans 400/500/600, JetBrains Mono 400/500. IBM Plex Sans is proportional (words). JetBrains Mono is monospaced (code, numbers, hashes, anything copied or compared in a column).

| Role | Size / line | Weight | Family | Other | Sample | Use |
|---|---|---|---|---|---|---|
| `title-lg` | 28px / 36px | 600 | sans (Titles) | -0.01em | Project overview | Page title. One per view, top of the Canvas. |
| `title` | 20px / 28px | 600 | sans (Titles) |  | Recent builds | Section and Dialog titles. |
| `heading` | 15px / 22px | 600 | sans (Titles) |  | Settings | Panel and Tool window headers, card titles. |
| `prose` | 17px / 28px | 400 | sans (Reading) |  | Toolkit apps start quiet and get out of your way. | Storytelling: onboarding, release notes, long explanations. Max line length 70ch. |
| `body` | 15px / 24px | 400 | sans (Reading) |  | Changes are saved as you work. | Explained text: descriptions, help text, empty states. |
| `control` | 14px / 20px | 500 | sans (Interface) |  | Save changes | Buttons, Menu items, Tabs, list rows, Input values. |
| `notice` | 14px / 20px | 400 | sans (Interface) |  | Build finished in 42s. | Notifications: Toast and Banner messages. The notice title uses heading. |
| `label` | 13px / 18px | 500 | sans (Interface) |  | Branch | Form field labels and Status badges. |
| `caption` | 12px / 16px | 500 | sans (Interface) | 0.02em | Updated 2 min ago | Status bar items, timestamps, Side rail group labels. |
| `code` | 14px / 22px | 400 | mono (Code) |  | git push origin main | Code examples and commands, in a code block on surface-sunken. |
| `code-sm` | 13px / 18px | 400 | mono (Code) |  | a1b2c3d  v2.4.0  12.8 ms | Inline code, IDs, hashes, versions and number columns. |

Rules: choose a role by context, never by size. At most three roles in one component. Weights 400, 500, 600 only (primary and confirm buttons 600, other controls 500). Never 700, never italic. `prose` is the only role with generous line spacing; cap at 70 characters per line. Four contexts: Titles, Reading (prose/body), Interface (control/notice/label/caption), Code.

## 2.5 Space, radius, size

### Spacing (4px grid)
| Token | Value | Use |
|---|---|---|
| `space-1` | 4px | Icon-to-label gap; padding inside Status badges. |
| `space-2` | 8px | Gap between controls in a Toolbar; horizontal padding of compact controls. |
| `space-3` | 12px | List row padding; gap between a field label and its Input. |
| `space-4` | 16px | Horizontal padding of Buttons and Inputs; gap between fields. |
| `space-5` | 20px | Panel padding on wide screens. |
| `space-6` | 24px | Canvas padding; gap between sections. |
| `space-8` | 32px | Gap between major page regions. |
| `space-12` | 48px | Empty-state and storytelling section padding. |

### Radius
| Token | Value | Use |
|---|---|---|
| `radius-sm` | 4px | Status badges, Checkboxes, Tab hover fills, code chips. |
| `radius-md` | 6px | Buttons, Inputs, Icon buttons, Menu items. |
| `radius-lg` | 10px | Panels, Popovers, Dialogs, the app mark. |
| `radius-full` | 999px | Avatars, Signature dots and counters only. |

### Sizes
| Token | Value | Use |
|---|---|---|
| `size-control-sm` | 28px | Compact controls: dense tables and secondary Toolbar actions only. |
| `size-control` | 36px | Default height of Buttons, Inputs, Tabs and Icon buttons. |
| `size-control-lg` | 44px | Touch layouts (default under 640px) and the main action of a Dialog. |
| `size-titlebar` | 48px | Height of the Title bar. |
| `size-toolbar` | 52px | Height of a Toolbar. |
| `size-statusbar` | 28px | Height of the Status bar. |
| `size-rail` | 56px | Width of the collapsed Side rail (icon strip). |
| `size-sidebar` | 280px | Default width of an open Tool window or Sidebar. |

Pad Panels `space-4` to `space-5`, the Canvas `space-6`. Control height: 36 default, 28 dense tables only, 44 touch (every control is `lg` under 640px) and the main action of a Dialog.

## 2.6 Shadows and glows
| Token | Night | Day | Use |
|---|---|---|---|
| `edge-light` | `inset 0 1px 0 rgba(255, 240, 225, 0.07)` | `inset 0 1px 0 rgba(255, 255, 255, 0.7)` | Edge light: a 1px highlight on the top edge of every Lift and Float surface. It's how Night shows a surface is nearer. |
| `glow-ember` | `0 0 0 1px rgba(250, 157, 95, 0.55), 0 0 18px rgba(250, 157, 95, 0.35)` | `0 0 0 1px rgba(185, 80, 14, 0.5)` | Ember glow: the halo on a focused Input, a hovered Primary button and the live Peek. Max one glowing element per view. |
| `glow-signal` | `0 0 12px rgba(166, 227, 161, 0.35)` | `0 0 0 1px rgba(36, 101, 24, 0.4)` | Signal glow: a soft halo behind a live Success dot or the unread dot. Status only. |
| `shadow-popover` | `0 6px 20px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(237, 227, 217, 0.08)` | `0 4px 16px rgba(74, 62, 53, 0.16), 0 0 0 1px rgba(74, 62, 53, 0.08)` | surface-raised layers only: Popovers, Menus, Dialogs, Toasts. Panels never cast shadows. |

Rules: Panels are flat, separated by `border-subtle`; only Float layers cast `shadow-popover`. `glow-ember`: at most one glowing element per view (focused Input, hovered Primary, live Peek). `glow-signal`: only a live Go dot.

## 2.7 The Keycap edge
- Primary, Secondary, Danger and Confirm buttons, and the App mark, carry a 2px inset ledge on the bottom edge. The label sits 2px higher.
- Ledge colours: Primary `accent-edge`; Secondary `border-strong`; Danger `danger-fg`; Confirm a darker red.
- Hover lightens the key. Pressed moves it down 1px and removes the ledge. Disabled removes the ledge.
- Ghost buttons and Icon buttons are quiet: no ledge. Panels, badges and Inputs never have one.

## 2.8 States and focus
- Hover: lighter fill (`surface-hover`). Title bar item hover = Lift: hover fill plus 2px `border-strong` ledge.
- Selected: `accent-subtle` wash plus a 3px `accent-strong` marker on the leading edge (rows) or 2px underneath (Tabs).
- Focus: 2px solid `focus-ring`, 2px offset, never removed.
- Disabled: `text-disabled`, no ledge, no hover.
- Motion: 80ms key press, 120ms ease-out hover, 180ms pop for menus and Peeks (fade 4px towards the edge), 220ms Notice tray rise. Everything appears without motion under `prefers-reduced-motion`.
- Hover timing: Tooltip 400ms, Peek 700ms ("Linger"). Unread dot: 6 to 7px `accent-strong`.

## 2.9 Layout rules
- App shell, top to bottom: Title bar (48), Toolbar (52), then Side rail (56) + Tool window (280) + Canvas + optional Inspector / Right rail (56), Status bar (28) at the bottom.
- Under 640px (touch): Title bar 56; rows 72; large Primary 44 full width; Side rail becomes a bottom Tab bar (64px, at most four items); Tool window and Inspector open as Sheets; Action menu becomes a bottom sheet (radius 16, 48px rows, Kbd hidden, Danger last in red after a divider); Right rail icons move up into the Title bar; Tooltips and Peeks are dropped (a tap opens the Inspector); Nav menu opens as a bottom Sheet; Notice tray fills 80% of height with a drag handle; Scrim = Void at 62%.
- Wide screens (1080p, ultrawide, 4K): add columns and panes. Never scale controls up.
- Canvas content max readable width for prose 70ch.

## 2.10 Floating layers: what goes where
| Layer | Home edge | Opens from | Holds | Never holds |
|---|---|---|---|---|
| Nav menu | Left | Side rail icon | Places (nouns): views, saved filters, pinned objects, recents. Search first. | Actions, forms |
| Action menu | Right of target | ⋯ button, right-click, Toolbar ⋯ | Actions (verbs) on the selection: commands, toggles, submenus, Kbd shortcuts, Danger last | Navigation |
| Switcher | Top | Title bar item | Objects of one type (projects, branches, workspaces). Search, recents, everything. | Mixed types, actions |
| Tooltip | Next to trigger | Hover 400ms, focus | A name + shortcut, one line | Sentences, links |
| Peek | Right | Right rail hover 700ms | Read-only summary: 1 status, up to 3 figures, freshness | Inputs, buttons, long lists |
| Notice tray | Bottom | Status bar bell | Event history: status, title, message, time, newest first, grouped Today / Earlier, unread dots | States (use a Banner), actions beyond one link |
| Toast | Bottom-right | The app, after an event | One event that just happened. Every Toast is also saved in the tray. | Errors that need action |
Shared behaviour: one at a time (opening closes any other; only a Dialog may sit above). Close on Esc, outside click or after a choice; hover layers close when the pointer leaves. Nav menu sits on `surface-chrome`; everything that acts on content on `surface-raised`; Tooltip is inverted. All but Tooltip use `shadow-popover`, `radius-lg` and `edge-light`. Arrow keys move through items, Enter chooses.
Sizes: Nav menu 264px, Action menu 232px (32px rows), Switcher 300px, Peek 260px, Toast max 360px, Notice tray max 360px.

## 2.11 Writing rules
- Plain, direct British English. Sentence case. Address the user as "you".
- Buttons start with a verb: "Create project", never "OK" or "Submit".
- Notices state what happened then what to do: "Build failed on step 3. View log".
- Numbers as figures. Relative times under a day ("2 min ago"), absolute after ("11 Dec, 13:07").
- No emoji in UI. Never "successfully". No "!" on system messages.
- Status always has a word.

## 2.12 Iconography
Provisional outline set, 20px, 1.5px stroke, round caps and joins, `currentColor`, in `text-secondary`; a status `-fg` only when the icon carries that status. Icon-only buttons always need a Tooltip and an `aria-label`. The full path set is in Appendix E (`P` dictionary).

## 2.13 Do and don't
- Do: one Primary per view; Vocabulary names exactly; tokens only; both themes; pins and callouts to explain example UI.
- Don't: hard-coded hex; blue accents; pure white text; keycap on non-pressable things; shadows on Panels; solid red except Confirm; yellow = peach confusion; weights 700 or italics; emoji; walls of text in docs.
# PART 3: VOCABULARY AND COMPONENTS

Use these names exactly in UI copy, code (class names use the same words: `tk-tool-window`), design notes and prompts. One term means one thing. Pattern in the Handbook for every item: **short line, then a large picture (live mock), then the details.** The mock markup for each item is given so the Handbook can render it live.

## 3.0 Name list
- **Night / Day**: dark default, light fallback.
- **Void, Deck, Floor, Lift, Float**: five depth layers.
- **Edge light**: 1px top highlight on raised surfaces.
- **Ember**: the peach accent. **Ember glow**: the one glow.
- **Signal**: Go, Wait, Stop, Done. **Signal glow**.
- **Ink**: Bright, Soft, Dim, Off.
- **Keycap edge**: 2px "press me" ledge. **Kbd**: shortcut keycap.
- Regions: **Title bar, Toolbar, Status bar, Side rail, Right rail, Tool window, Inspector, Canvas, Panel**.
- Layers: **Nav menu, Action menu, Switcher, Tooltip, Peek, Notice tray, Toast, Banner, Status badge**, plus **Popover, Dialog, Sheet, Empty state, Scrim**.
- Buttons: **Primary, Secondary, Ghost, Danger, Confirm, Icon**.
- Identity: **Toolkit, Signature, App mark, Cappuccino** (palette: Night/Cream... legacy: Espresso = Night, Cream = Day).
- Never call things: Panel (not card, box, tile); Popover (not dropdown panel, flyout); Nav menu (not sidebar menu, drawer); Action menu (not context panel); Switcher (not picker, selector); Peek (not hover card); Notice tray (not notification centre, inbox); Dialog (not modal, popup); Sheet (not drawer).

## 3.1 A. Night terms (board: Vocabulary · Night terms)

### 01. Depth: Void, Deck, Floor, Lift, Float
- **Short line:** Five layers. Nearer is lighter.
- **Description:** Five named layers. In Night, nearer is lighter. Void holds wells and code, Deck is the app frame, Floor is where the work happens, Lift is for small pressable surfaces, Float is for menus and anything that hovers.
- **Tokens:** surface-sunken · surface-chrome · surface-base · surface-raised. Never skip two layers.
- **Live mock markup (render on its topic page):**

```html
<div class="col"><div style="height:34px;border-radius:8px;background:var(--surface-sunken);border:1px solid var(--border-subtle);margin-left:0px;display:flex;align-items:center;padding:0 12px;font:600 13px/1 var(--font-sans);">Void</div><div style="height:34px;border-radius:8px;background:var(--surface-chrome);border:1px solid var(--border-subtle);margin-left:22px;display:flex;align-items:center;padding:0 12px;font:600 13px/1 var(--font-sans);">Deck</div><div style="height:34px;border-radius:8px;background:var(--surface-base);border:1px solid var(--border-subtle);margin-left:44px;display:flex;align-items:center;padding:0 12px;font:600 13px/1 var(--font-sans);">Floor</div><div style="height:34px;border-radius:8px;background:var(--surface-raised);border:1px solid var(--border-subtle);margin-left:66px;display:flex;align-items:center;padding:0 12px;font:600 13px/1 var(--font-sans);box-shadow:var(--shadow-popover),var(--edge-light);">Lift</div><div style="height:34px;border-radius:8px;background:var(--surface-raised);border:1px solid var(--border-subtle);margin-left:88px;display:flex;align-items:center;padding:0 12px;font:600 13px/1 var(--font-sans);box-shadow:var(--shadow-popover),var(--edge-light);">Float</div></div>
```

### 02. Edge light
- **Short line:** A 1px highlight on raised surfaces.
- **Description:** A 1px warm highlight on the top edge of a surface. It is how Night says this is nearer, without a heavy shadow.
- **Tokens:** edge-light. Lift and Float only.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-action-menu" style="width:210px"><div class="tk-action-item">Rename<span class="tk-kbd">F2</span></div><div class="tk-action-item">Copy hash<span class="tk-kbd">⌘C</span></div></div>
```

### 03. Ember
- **Short line:** Peach. For the one main action.
- **Description:** The peach accent. It fills the one Primary button, marks the selected item and colours links. If everything is peach, nothing is.
- **Tokens:** accent · accent-subtle · accent-text. One Primary per view.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf"><button class="tk-button tk-button--primary">New build</button><span class="tk-status" style="background:var(--accent-subtle);color:var(--accent-text)">Selected</span><a class="tk-link" href="#">View log</a></div>
```

### 04. Ember glow
- **Short line:** The only glow. Shows where you are.
- **Description:** The halo on a focused Input and a hovered Primary button. It is the only glow in the system, so it always means: this is where you are.
- **Tokens:** glow-ember. At most one glowing element per view.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf"><input class="tk-input" style="box-shadow:var(--glow-ember);border-color:var(--accent-strong);width:170px" value="feature/login"><button class="tk-button tk-button--primary" style="box-shadow:inset 0 -2px 0 var(--accent-edge),var(--glow-ember)">Build</button></div>
```

### 05. Signal and Signal glow
- **Short line:** Green, yellow, red, mauve. Always with a word.
- **Description:** Status colour. Go is green, Wait is yellow, Stop is red and Done is mauve. Every one carries a word, so colour is never alone. Only a live Go dot glows softly.
- **Tokens:** success-fg · attention-fg · danger-fg · done-fg · glow-signal.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf"><span class="tk-status tk-status--success">Passing</span><span class="tk-status tk-status--attention">Pending</span><span class="tk-status tk-status--danger">Failed</span><span class="tk-status tk-status--done">Merged</span></div>
```

### 06. Ink
- **Short line:** Four text levels. Never pure white.
- **Description:** Text comes in four levels. Bright for content, Soft for support, Dim for hints and times, Off for disabled only. Never pure white.
- **Tokens:** text-primary · text-secondary · text-muted · text-disabled.
- **Live mock markup (render on its topic page):**

```html
<div class="col"><div style="font:600 20px/28px var(--font-sans);color:var(--text-primary)">Bright · build finished</div><div style="font:500 17px/24px var(--font-sans);color:var(--text-secondary)">Soft · main passed in 42s</div><div style="font:400 14px/20px var(--font-sans);color:var(--text-muted)">Dim · updated 2 min ago</div><div style="font:400 14px/20px var(--font-sans);color:var(--text-disabled)">Off · disabled label</div></div>
```

### 07. Keycap edge
- **Short line:** A 2px ledge means press me.
- **Description:** A 2px ledge under pressable buttons. Pressing pushes the key down onto it. Ghost buttons are quiet, so they have no ledge. A ledge always means press me.
- **Tokens:** accent-edge · border-strong · danger-fg.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf"><button class="tk-button tk-button--primary">Create</button><button class="tk-button tk-button--secondary">Export</button><button class="tk-button tk-button--danger">Delete</button><button class="tk-button tk-button--ghost">Filter</button></div>
```

### 08. Kbd
- **Short line:** A tiny keycap for shortcuts.
- **Description:** A tiny keycap that shows a keyboard shortcut. It sits at the right end of menu items and inside tooltips.
- **Tokens:** .tk-kbd.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf"><span class="tk-kbd">⌘</span><span class="tk-kbd">K</span><span class="tk-kbd">F2</span><span class="tk-kbd">Esc</span></div>
```

## 3.2 B. App regions (board: Vocabulary · App regions)

### 09. Title bar
- **Short line:** App mark, project, branch, account.
- **Description:** The top strip on the Deck. It holds the App mark, the project and branch (each opens a Switcher) and the account. Hovering an item lifts it onto a small ledge.
- **Tokens:** size-titlebar 48 · surface-chrome.
- **Live mock markup (render on its topic page):**

```html
<div style="width:100%;"><div class="tk-title-bar" style="border-radius:10px;border:1px solid var(--border-subtle)"><span class="tk-app-mark" style="background:var(--signature-teal)">B</span><span class="tk-bar-item">Buildboard / web-app<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span><span class="tk-bar-item">main<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span><span style="margin-left:auto" class="tk-bar-item">Sam</span></div></div>
```

### 10. Toolbar
- **Short line:** Actions for this view. One Primary.
- **Description:** The row of actions for the current view. Ghost buttons on the left, other actions in the middle, and at most one Primary button on the far right.
- **Tokens:** size-toolbar 52 · surface-chrome.
- **Live mock markup (render on its topic page):**

```html
<div style="width:100%;"><div class="tk-toolbar" style="border-radius:10px;border:1px solid var(--border-subtle)"><button class="tk-button tk-button--ghost">Filter</button><button class="tk-button tk-button--ghost">Sort</button><span class="tk-toolbar__spacer"></span><button class="tk-button tk-button--secondary">Export</button><button class="tk-button tk-button--primary">New build</button></div></div>
```

### 11. Side rail
- **Short line:** Icons that open menus and panels.
- **Description:** A strip of icon buttons on the left. The active one is washed in Ember with a thin marker. Clicking an icon opens the Nav menu or a Tool window.
- **Tokens:** size-rail 56 · accent-strong marker.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-side-rail" style="height:170px;width:56px;border-radius:10px;border:1px solid var(--border-subtle)"><button class="tk-button tk-button--ghost tk-button--icon is-active"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg></button><button class="tk-button tk-button--ghost tk-button--icon"><svg viewBox="0 0 24 24"><path d="m12 4 2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z"/></svg></button><button class="tk-button tk-button--ghost tk-button--icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg></button></div>
```

### 12. Tool window
- **Short line:** Lists and trees beside the rail.
- **Description:** A panel beside the rail for lists and trees. The selected row has an Ember wash and a 3px marker. It is on the Floor and can be resized or closed.
- **Tokens:** size-sidebar 280 · accent-subtle.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-tool-window" style="width:230px;border-radius:10px;border:1px solid var(--border-subtle)"><div class="caption" style="color:var(--text-muted);margin-bottom:8px">Builds</div><div class="tk-row is-selected">main<span class="code-sm" style="margin-left:auto;color:var(--text-muted)">a1b2c3d</span></div><div class="tk-row">feature/login</div><div class="tk-row">fix/cache</div></div>
```

### 13. Canvas
- **Short line:** Where the work happens.
- **Description:** The main work area. It holds the page title in the largest text role and everything the person came to do. Most pixels in any app are Canvas.
- **Tokens:** surface-base · space-6 padding · title-lg.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-canvas" style="width:100%;border-radius:10px;border:1px solid var(--border-subtle);padding:20px"><h3 class="title-lg" style="margin:0 0 4px">main</h3><p class="body" style="margin:0;color:var(--text-secondary)">Every push runs the full suite.</p></div>
```

### 14. Panel
- **Short line:** Flat, bordered group. Never a card.
- **Description:** A flat, bordered group of related content on the Canvas. It never casts a shadow and never has a keycap edge. Call it a Panel, never a card.
- **Tokens:** border-subtle · radius-lg · space-4.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-panel" style="width:100%"><div class="heading" style="margin-bottom:6px;display:flex;gap:8px;align-items:center">Tests <span class="tk-status tk-status--success">Passing</span></div><div class="code-sm" style="color:var(--text-muted)">412 passed · 0 failed</div></div>
```

### 15. Right rail and Inspector
- **Short line:** Hover for a name, linger for a Peek.
- **Description:** Icons on the right edge for panels about the selection: Details, Insights, Comments. Hovering shows a Tooltip, lingering shows a Peek, clicking opens the full Inspector. A dot means something changed.
- **Tokens:** size-rail 56 · at most 5 icons.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf" style="align-items:flex-start"><div class="tk-right-rail" style="height:150px;border-radius:10px;border:1px solid var(--border-subtle)"><div class="tk-rail-btn"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/></svg></div><div class="tk-rail-btn" style="background:var(--surface-hover)"><svg viewBox="0 0 24 24"><path d="M5 19V9M12 19V5M19 19v-7"/></svg><span class="tk-rail-btn__dot"></span></div><div class="tk-rail-btn"><svg viewBox="0 0 24 24"><path d="M5 5h14v10H9l-4 4z"/></svg></div></div><div class="tk-peek" style="width:200px;padding:12px"><div class="tk-peek__head">Insights</div><div class="tk-peek__stat">Pass rate<b>98.2%</b></div></div></div>
```

### 16. Status bar
- **Short line:** Sync, branch, and the notice bell.
- **Description:** The thin strip at the bottom. It shows sync state, branch and counts, and the bell on the right opens the Notice tray.
- **Tokens:** size-statusbar 28 · caption.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-status-bar" style="width:100%;border-radius:10px;border:1px solid var(--border-subtle)"><span style="color:var(--success-fg)">● Synced</span><span>main</span><span style="margin-left:auto;color:var(--text-primary)">2 notices</span></div>
```

## 3.3 C. Layers and feedback (board: Vocabulary · Layers and feedback)

### 17. Nav menu
- **Short line:** Left. Places to go.
- **Description:** The left floating menu. It holds places to go: views, saved filters, pinned items and recents. Search comes first. It never holds actions.
- **Tokens:** surface-chrome · 264px · accent-subtle marker.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-nav-menu">
<input class="tk-input tk-nav-menu__search" placeholder="Go to…">
<div class="tk-nav-item"><svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>Overview</div>
<div class="tk-nav-item is-current"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>Builds<span class="tk-nav-item__count">128</span></div>
<div class="tk-nav-item"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>Scheduled<span class="tk-nav-item__count">4</span></div>
<div class="tk-nav-menu__group">Pinned</div>
<div class="tk-nav-item"><svg viewBox="0 0 24 24"><path d="m12 4 2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z"/></svg>release/2.4</div>
<div class="tk-nav-item"><svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Failed this week<span class="tk-nav-item__count">3</span></div>
</div>
```

### 18. Action menu
- **Short line:** Right. Things to do.
- **Description:** The right floating menu. It holds things to do to the selection: commands, toggles, submenus and, last, the destructive action. Shortcuts show as keycaps.
- **Tokens:** surface-raised · 232px · 32px rows.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-action-menu">
<div class="tk-action-menu__title">main · a1b2c3d</div>
<div class="tk-action-item"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Rename<span class="tk-kbd">F2</span></div>
<div class="tk-action-item"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>Copy hash<span class="tk-kbd">⌘C</span></div>
<div class="tk-action-item"><svg viewBox="0 0 24 24"><path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/></svg>Pin to Nav menu<span class="tk-kbd">P</span></div>
<div class="tk-action-sep"></div>
<div class="tk-action-item"><span class="tk-action-item__check"><svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg></span>Watch builds</div>
<div class="tk-action-item"><span class="tk-action-item__check"></span>Show skipped</div>
<div class="tk-action-item">Move to<span style="margin-left:auto;display:flex"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></span></div>
<div class="tk-action-sep"></div>
<div class="tk-action-item tk-action-item--danger"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>Delete branch<span class="tk-kbd">⌫</span></div>
</div>
```

### 19. Switcher
- **Short line:** Swap project or branch.
- **Description:** Opens from the Title bar. It swaps one kind of object only: all projects, or all branches. Search, then recents, then everything.
- **Tokens:** surface-raised · 300px.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-switcher"><input class="tk-input" placeholder="Switch project…"><div class="tk-nav-menu__group" style="padding-top:4px">Recent</div><div class="tk-nav-item is-current">web-app</div><div class="tk-nav-item">api-gateway</div><div class="tk-nav-item">docs-site</div></div>
```

### 20. Tooltip and Peek
- **Short line:** Hover names it. Linger previews it.
- **Description:** Hover an icon for 400ms and a Tooltip names it. Linger for 700ms and a Peek shows a read-only summary: one status, up to three figures, and how fresh it is.
- **Tokens:** shadow-popover · 260px Peek.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-peek"><div class="tk-peek__head">Insights <span class="tk-status tk-status--success">Healthy</span></div>
<div class="tk-peek__stat">Pass rate<b>98.2%</b></div><div class="tk-peek__stat">Median build<b>42s</b></div><div class="tk-peek__stat">Flaky tests<b>2</b></div>
<div class="tk-peek__foot">Updated 2 min ago · Click to open</div></div><span class="tk-tooltip" style="position:static;margin-left:12px">Insights<span class="tk-kbd">I</span></span>
```

### 21. Notice tray
- **Short line:** Rolls up from the bell. Keeps history.
- **Description:** Rolls up from the Status bar bell. It keeps the history of every notice, newest first, grouped Today and Earlier, with unread dots.
- **Tokens:** surface-raised · 220ms rise · max 360px.
- **Live mock markup (render on its topic page):**

```html
<div class="tk-notice-tray" style="border-radius:10px;width:100%">
<div class="tk-notice-tray__handle"></div>
<div class="tk-notice-tray__head"><span class="heading">Notices</span><span class="tk-status tk-status--neutral">2 unread</span><button class="tk-button tk-button--ghost tk-button--sm">Mark all read</button></div>
<div class="tk-notice-tray__body">
<div class="tk-notice-tray__group">Today</div>
<div class="tk-notice-row is-unread"><span style="color:var(--danger-fg)"><svg class="tk-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18L12 4z"/><path d="M12 10v4M12 17h.01"/></svg></span><div><div class="tk-notice-row__title">Build failed on step 3</div><div class="tk-notice-row__msg">fix/cache · 2 tests failed. <a class="tk-link" href="#">View log</a></div></div><span class="tk-notice-row__time">13:42</span></div>
<div class="tk-notice-row is-unread"><span style="color:var(--attention-fg)"><svg class="tk-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18L12 4z"/><path d="M12 10v4M12 17h.01"/></svg></span><div><div class="tk-notice-row__title">Review needed</div><div class="tk-notice-row__msg">Deploy to production waits for approval.</div></div><span class="tk-notice-row__time">13:10</span></div>
<div class="tk-notice-tray__group">Earlier</div>
<div class="tk-notice-row"><span style="color:var(--success-fg)"><svg class="tk-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg></span><div><div class="tk-notice-row__title">Deployed v2.4.0</div><div class="tk-notice-row__msg">Live on all regions.</div></div><span class="tk-notice-row__time">10 Dec</span></div>
</div></div>
```

### 22. Toast and Banner
- **Short line:** Toast: just happened. Banner: still true.
- **Description:** A Toast reports something that just happened and fades out. A Banner sits on the Canvas while a state lasts. Every Toast is also saved in the Notice tray.
- **Tokens:** .tk-toast · .tk-banner--attention.
- **Live mock markup (render on its topic page):**

```html
<div class="col"><div class="tk-toast"><span style="color:var(--success-fg)"><svg class="tk-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg></span><div><div class="tk-toast__title">Build finished</div><div class="tk-toast__msg">main passed in 42s. <a class="tk-link" href="#">View log</a></div></div></div><div class="tk-banner tk-banner--attention"><svg class="tk-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18L12 4z"/><path d="M12 10v4M12 17h.01"/></svg><span><b>Review needed.</b> Deploy waits for approval.</span></div></div>
```

### 23. Status badge
- **Short line:** Colour plus a word.
- **Description:** A small label that pairs a status colour with a word. Place it after the thing it describes. It is never clickable.
- **Tokens:** .tk-status--success · --attention · --danger · --done · --neutral.
- **Live mock markup (render on its topic page):**

```html
<div class="rowf"><span class="tk-status tk-status--success">Passing</span><span class="tk-status tk-status--attention">Pending</span><span class="tk-status tk-status--danger">Failed</span><span class="tk-status tk-status--done">Merged</span><span class="tk-status tk-status--neutral">Draft</span></div>
```

## 3.4 Other vocabulary (from original Toolkit, still valid)
- **App shell**: the fixed frame every app shares. Never rearranged between apps.
- **Popover**: small floating layer anchored to a control (filters, pickers).
- **Dialog**: modal layer that blocks the app until answered. **Sheet**: Dialog sliding from an edge; on small screens how Tool windows and Inspectors open.
- **Banner**: full-width message at top of the Canvas for a state that persists. **Toast**: short-lived, bottom-right. **Empty state**: `body` text and one action.
- **Hover vocabulary:** Hover fill (`surface-hover`); Lift (Title bar item on hover: fill + 2px `border-strong` ledge); Linger (hover long enough for a Peek, 700ms); Unread dot (6 to 7px `accent-strong`).
- **Buttons:** Primary (peach `accent`, keycap `accent-edge`, one per view, weight 600); Secondary (`surface-raised`, `border-strong` outline and keycap); Ghost (no border, hover fill only, for Toolbars and Panels); Danger (outlined `danger-fg`, red keycap, opens a confirmation Dialog); Confirm (solid red `danger`, only inside that Dialog); Icon button (square Ghost with Tooltip and `aria-label`).
- **Identity:** Signature (one colour per app: `signature-*`, only on App mark, Title bar dot, marketing). App mark: the app initial in `title` type in a `radius-lg` square filled with the Signature, on a keycap edge.
- **Text roles:** `title-lg, title, heading, prose, body, control, notice, label, caption, code, code-sm`.
- **Quick picks:** page background `surface-base`; Toolbar/Title bar/Status bar `surface-chrome`; code block or well `surface-sunken`; menu/popover/toast `surface-raised` + `shadow-popover`; main action Primary; other actions Secondary (Ghost in Toolbars); destructive Danger then solid Confirm in a Dialog; link `accent-text` underlined; page title `title-lg`; explained text `body`; storytelling `prose`; button/menu label `control`; a notification `heading` title + `notice` message; code `code` or `code-sm` inline.
# PART 4: THE CANVAS AND EXAMPLE SCREENS (TOOLKIT CANVAS, THE KING)

Toolkit Canvas is one pan-and-zoom canvas of 15 boards plus section titles and one sticky note. The Handbook's Landscape must reproduce this layout. Coordinates are canvas pixels at 100% zoom; origin (0,0) is the top-left of the Language title. Total extent about 11,024 x 12,104. Boards have 80px gutters.

## 4.1 Landscape layout (from canvas.json)
| # | Board file | Title | x | y | w | h |
|---|---|---|---|---|---|---|
| 1 | Main.dc.html | Language · Colour | 0 | 300 | 1200 | 1120 |
| 2 | Type.dc.html | Language · Type | 1280 | 300 | 1200 | 880 |
| 3 | Keys.dc.html | Language · Keys and signals | 2560 | 300 | 1200 | 1000 |
| 4 | Themes.dc.html | Language · Themes | 3840 | 300 | 1200 | 640 |
| 5 | VocabNightTerms.dc.html | Vocabulary · Night terms | 0 | 1960 | 1944 | 1056 |
| 6 | VocabAppRegions.dc.html | Vocabulary · App regions | 2024 | 1960 | 1944 | 1096 |
| 7 | VocabLayers.dc.html | Vocabulary · Layers and feedback | 4048 | 1960 | 1944 | 1376 |
| 8 | Phone1Builds.dc.html | Phone · Builds list | 0 | 3876 | 1206 | 1036 |
| 9 | Phone2Detail.dc.html | Phone · Build detail with Action sheet | 1286 | 3876 | 1206 | 1036 |
| 10 | Phone3Notices.dc.html | Phone · Notice tray | 2572 | 3876 | 1206 | 1036 |
| 11 | Desk1080Workspace.dc.html | 1080p · Workspace | 0 | 5452 | 2858 | 1300 |
| 12 | Desk1080Layers.dc.html | 1080p · Floating layers | 2938 | 5452 | 2858 | 1300 |
| 13 | Ultrawide.dc.html | Ultrawide · Pipeline | 0 | 7292 | 4664 | 1728 |
| 14 | UHD4KOverview.dc.html | 4K · Overview | 0 | 9560 | 5472 | 2544 |
| 15 | UHD4KSplit.dc.html | 4K · Split canvas | 5552 | 9560 | 5472 | 2544 |

### Section titles and notes on the Landscape
| Id | x | y | Kind | Text |
|---|---|---|---|---|
| t_Language | 0 | 0 | title1 | Language |
| t_Vocabulary | 0 | 1660 | title1 | Vocabulary |
| t_Phone390844 | 0 | 3576 | title1 | Phone · 390 × 844 |
| t_1080p19201080 | 0 | 5152 | title1 | 1080p · 1920 × 1080 |
| t_4K38402160 | 0 | 9260 | title1 | 4K · 3840 × 2160 |
| howto | -880 | 300 | sticky orange | How to read this canvas: drag to pan, pinch or scroll to zoom. Rows go Language, Vocabulary, then Screens at phone, 1080p, ultrawide and 4K. On every screen, numbered pins match the cards beside it. Each card names the Vocabulary term, its layer, and its tokens. |

Rows: **Language** (y 0, four boards side by side), **Vocabulary** (y 1660, three wide boards), **Phone · 390 × 844** (y 3576, three phones), **1080p · 1920 × 1080** (y 5152, two screens), **Ultrawide · 3440 × 1440** (y ~7000, one), **4K · 3840 × 2160** (y 9260, two). Screen boards are the screen at 100% plus margins for callout cards (phones 1206 wide for a 390 screen; 1080p boards 2858 wide for 1920).

## 4.2 The four Language boards
1. **Language · Colour** (1200 x 1120): Cappuccino palette by role: surfaces (Void, Deck, Floor, Lift/raised, hover), Ink levels, Ember set, Signal set, borders, and the four Signatures. Each swatch shows token name and hex.
2. **Language · Type** (1200 x 880): the 11 text roles with samples, size/line/weight, grouped in 4 contexts, plus the two families.
3. **Language · Keys and signals** (1200 x 1000): button set (Primary, Secondary, Ghost, Danger, Confirm, Icon) in rest, hover, pressed, disabled with Keycap edge, Kbd, Status badges with words, focus ring.
4. **Language · Themes** (1200 x 640): the same screen fragment in Night and Day side by side. Day is `#f6f1ea` floor, Night `#1f1b19` floor.
Source for each: `lang.py` functions `palette()`, `typeb()`, `keys()`, `day()` (Appendix E).

## 4.3 The three Vocabulary boards
Each is a grid of vocabulary cards: number, term, one short line, a live mock, token line. Contents are the 23 items in Part 3: Night terms 01 to 08 (1944 x 1056), App regions 09 to 16 (1944 x 1096), Layers and feedback 17 to 23 (1944 x 1376).

## 4.4 How callouts work (the Callout system)
- Each example screen is shown at 100% inside a Sheet frame (rounded for phones, radius 28). The Sheet has a kicker (`Screen · Phone`), a title, and a subtitle (size, input, theme).
- **Pin:** an Ember circle (28px, mono 13px 600, `accent` fill, `on-accent` text, 2px `accent-edge` ledge, `glow-ember`) placed on an element. Pins are numbered in reading order: left-column cards top to bottom, then right-column cards top to bottom.
- **Card (`.co`):** `surface-raised`, `border-subtle`, `radius-lg`, `shadow-popover` + `edge-light`. Contents: the pin number, **term** (15px/600), **layer** (mono caps, `accent-text`), **why-line** (14px, Soft ink, 66 characters or fewer), **token line** (mono 12px, Dim ink).
- **Leader line:** elbow line in `accent` at 50% opacity from pin to card. Cards sit in the left or right margin, stacked top to bottom without overlap, clamped so none starts above the screen.
- **Anchors:** each callout has an anchor `a` (the element `data-a="..."` inside the screen), a position `at` on that element (`tl` top-left, `tr`, `l`, `r`, `c` centre, or a fractional `[x, y]`), the margin `side` (`l` or `r`), and a nudge `dx, dy` in px. The original measured these in Chromium. The Handbook should do the same at runtime with `getBoundingClientRect()` so pins stay correct when fonts load.
- The callout cards use the design language themselves, which makes the canvas a reference as well as a record.

## 4.5 The example application: "Buildboard"
All screens show Buildboard, a CI/pipeline dashboard (placeholder data: build names, hashes, times). Concept: Title bar with App mark (Signature mauve), project and branch Switcher triggers, account; Toolbar with Ghost actions and one Primary ("Run build"); Side rail with icons (builds, search, settings); Tool window listing builds with a selected row; Canvas with title (`title-lg`), Panels with figures, a Table of builds (mono hashes, Status badges), a Code block of logs on Void; Right rail (details, insights, comments) with an unread dot; Status bar with sync, branch, counts and bell. Data is invented; replace freely. Layout specifics are in `screens.py` and `desks.py` (Appendix E).

## 4.6 Every example screen with its callouts
Fields per callout: anchor · position · term · layer · why-line · token line · card side.

### Screen · Phone · Builds list  (390 x 844; 390 × 844 · touch · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Title bar | Deck | Same bar, 56px on touch. Mark, project, bell. | `size-titlebar 48 → 56 · surface-chrome` | `m_top` | [0.62, 0.5] | l | 0,0 |
| 2 | Tabs | Floor | Filter the list. Ember underline marks the active tab. | `tk-tab · accent-strong 2px` | `m_tabs` | c | l | 0,0 |
| 3 | Row | Floor | 72px tall for thumbs. Status sits right, with a word. | `min-height 72 · border-subtle` | `m_row0` | c | l | 0,0 |
| 4 | Tab bar | Deck | The Side rail drops to the bottom. Four items max. | `surface-chrome · 64px · accent marker` | `m_tabbar` | c | l | 0,0 |
| 5 | Switcher | Deck | Tap the project to open a Switcher sheet. | `tk-bar-item · surface-raised` | `m_project` | tl | r | -6,-6 |
| 6 | Bell | Deck | Right rail icons move up into the Title bar. | `tk-rail-btn · accent dot` | `m_bell` | tl | r | 2,2 |
| 7 | Status badge | Floor | Colour plus a word, as on desktop. | `success-fg · success-subtle` | `m_badge` | tl | r | 2,-4 |
| 8 | Primary, large | Lift | 44px, full width, one per screen. Ledge stays. | `tk-button--lg · accent-edge` | `m_primary` | tl | r | -6,-6 |

### Screen · Phone · Build detail with Action sheet  (390 x 844; 390 × 844 · touch · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Back | Deck | Ghost icon button. Always top left. | `tk-button--ghost · 44px target` | `m_back` | tl | l | 4,4 |
| 2 | Banner | Floor | Says what is still true about this build. | `tk-banner--success · space-3` | `m_banner` | c | l | 0,0 |
| 3 | Panel | Floor | Same flat Panel, stacked in one column. | `border-subtle · radius-lg · space-4` | `m_panel` | tl | l | 6,6 |
| 4 | Code block | Void | Logs stay mono, small, and clip at the edge. | `surface-sunken · code-sm` | `m_code` | tl | l | 6,6 |
| 5 | Scrim | Float | Void at 62% dims everything behind a sheet. | `surface-sunken · 62% alpha` | `m_scrim` | tr | r | -20,60 |
| 6 | Action sheet | Float | On touch the Action menu becomes a bottom sheet. | `surface-raised · radius 16 · 48px rows` | `m_sheet` | tl | r | 24,10 |
| 7 | No Kbd | Float | Shortcut keycaps are hidden on touch. | `tk-kbd hidden · 48px rows` | `m_item1` | r | r | -24,0 |
| 8 | Danger item | Float | Delete sits last, in red, after a divider. | `danger-fg · danger-subtle` | `m_danger` | tl | r | 24,6 |

### Screen · Phone · Notice tray  (390 x 844; 390 × 844 · touch · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Toast | Float | Just happened. Floats above the scrim, then fades. | `surface-raised · shadow-popover` | `m_toast` | tl | l | 10,8 |
| 2 | Notice tray | Float | Rolls up from the bottom. Keeps history. | `surface-raised · 220ms rise` | `m_tray` | [0.5, 0.93] | l | 0,0 |
| 3 | Handle | Float | Drag it down to dismiss the tray. | `border-strong · 36 × 4` | `m_handle` | c | l | 0,0 |
| 4 | Group label | Float | Today, Earlier. Caption role in Dim ink. | `caption · text-muted` | `m_group` | [0.9, 0.5] | l | 0,0 |
| 5 | Unread dot | Float | Ember dot means unread. Opening clears it. | `accent-strong · glow-ember` | `m_unread` | tl | r | 0,22 |
| 6 | Notice row | Float | Icon, title, message, time. Colour is never alone. | `danger-fg · notice-icon 20` | `m_unread` | [0.95, 0.5] | r | 0,0 |
| 7 | Ghost action | Float | Quiet actions sit in the tray header. | `tk-button--ghost · sm` | `m_markall` | tl | r | 0,-4 |

### Screen · 1080p · Workspace  (1920 x 1080; 1920 × 1080 · desktop · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Title bar | Deck | App mark, project, branch, account. | `size-titlebar 48 · surface-chrome` | `titlebar` | [0.55, 0.5] | l | 0,0 |
| 2 | Switcher trigger | Deck | Project and branch each open a Switcher. | `tk-bar-item · hover lifts` | `branch` | tl | l | -4,-4 |
| 3 | Side rail | Deck | Icons that open panels. Active one washed in Ember. | `size-rail 56 · accent-strong marker` | `railactive` | tl | l | -2,-2 |
| 4 | Tool window | Floor | Lists beside the rail. Selected row: Ember wash and marker. | `size-sidebar 280 · accent-subtle` | `rowsel` | [0.5, 0.5] | l | 0,0 |
| 5 | Canvas | Floor | Where the work happens. Title lg names the page. | `surface-base · space-6 · title-lg` | `head` | [0.25, 0.5] | l | 0,0 |
| 6 | Status bar | Deck | Sync, branch, counts and the notice bell. | `size-statusbar 28 · caption` | `statusbar` | [0.15, 0.5] | l | 0,0 |
| 7 | Primary button | Lift | One per view, far right, with a keycap ledge. | `accent · accent-edge · size-control 36` | `primary` | tl | r | -4,-4 |
| 8 | Status badge | Floor | Colour plus a word. Never colour alone. | `success-fg · success-subtle · label` | `badge` | tr | r | 2,-2 |
| 9 | Panel | Floor | Flat and bordered. Never a card, never a shadow. | `border-subtle · radius-lg · space-4` | `panel3` | tr | r | -10,10 |
| 10 | Table | Floor | Plain rows. Mono for hashes. Selected row washes Ember. | `border-subtle · code-sm · accent-subtle` | `table` | [0.97, 0.2] | r | 0,0 |
| 11 | Code block | Void | Logs and code sit down in the Void. | `surface-sunken · code 14 / 22` | `code` | [0.97, 0.5] | r | 0,0 |
| 12 | Right rail | Deck | Panels about the selection. Dot means something changed. | `size-rail 56 · accent dot` | `r2` | tl | r | -2,-2 |

### Screen · 1080p · Floating layers in context  (1920 x 1080; 1920 × 1080 · desktop · every layer open at once)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Nav menu | Float | Left. Places you go. Roomy, chrome-tinted. | `surface-chrome · 264px · accent marker` | `navmenu` | tr | l | -30,30 |
| 2 | Switcher | Float | Opens under the Title bar item. Recent first. | `surface-raised · 300px · search first` | `switcher` | tr | l | -30,40 |
| 3 | Action menu | Float | Right. Things you do to the selection. Verbs. | `surface-raised · 232px · 32px rows` | `actionmenu` | tl | l | -10,16 |
| 4 | Kbd | Float | Shortcuts sit at the right end of each item. | `tk-kbd · text-secondary` | `kbd` | c | l | 14,0 |
| 5 | Danger item | Float | Last, in red, after a divider. | `danger-fg · danger-subtle` | `dangeritem` | tl | l | -8,8 |
| 6 | Notice bell | Deck | Opens the Notice tray. Count shows unread. | `tk-bar-item · status bar` | `bell` | tl | l | -2,-2 |
| 7 | Toast | Float | Just happened. Fades on its own after a few seconds. | `surface-raised · shadow-popover · 360 max` | `toast` | tr | r | -10,10 |
| 8 | Tooltip | Float | Hover names it. Kbd shows the shortcut. | `text-primary fill · 400ms delay` | `tooltip` | tl | r | -4,-4 |
| 9 | Peek | Float | Linger and it previews. Click opens the Inspector. | `surface-raised · 260px · 700ms delay` | `peek` | tr | r | -10,10 |
| 10 | Notice tray | Float | Rolls up from the bell. Keeps history. | `surface-raised · 220ms rise · max 360` | `tray` | tl | r | 20,10 |

### Screen · Ultrawide · Pipeline, three panes  (3440 x 1440; 3440 × 1440 · 21:9 · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Title bar | Deck | Mark, project, branch, account. Aligned to the columns. | `size-titlebar 48 · surface-chrome` | `titlebar` | [0.6, 0.5] | l | 0,0 |
| 2 | Side rail | Deck | Same 56px rail on every screen size. | `size-rail 56 · accent-strong marker` | `railactive` | tl | l | -2,-2 |
| 3 | Tool window | Floor | Stays 300px. Extra width never goes here. | `size-sidebar 300 · accent-subtle` | `rowsel` | [0.5, 0.5] | l | 0,0 |
| 4 | Canvas | Floor | Wide screens add columns, never bigger controls. | `controls 36px · space-8 padding` | `head` | [0.15, 0.5] | l | 0,0 |
| 5 | Panel row | Floor | Four Panels across, one per pipeline stage. | `grid 4 × 1fr · gap space-4` | `stage1` | tl | l | 10,10 |
| 6 | Table | Floor | Fifteen rows fit with no scrolling. | `border-subtle · rows 44px` | `table` | tl | l | 20,20 |
| 7 | Primary button | Lift | Still one, still far right. | `accent · accent-edge` | `primary` | tl | r | -4,-4 |
| 8 | Code block | Void | Sits beside the Table when there is room. | `surface-sunken · code 14 / 22` | `code` | [0.97, 0.5] | r | 0,0 |
| 9 | Inspector | Floor | Opens from the Right rail. Selection details. | `width 440 · surface-base · border-subtle` | `inspector` | [0.5, 0.45] | r | 0,0 |
| 10 | Tabs | Floor | Ember underline marks the active tab. | `tk-tab · accent-strong 2px` | `insptabs` | [0.5, 0.5] | r | 0,0 |
| 11 | Right rail | Deck | Panels about the selection. Dot means changed. | `size-rail 56 · accent dot` | `r2` | tl | r | -2,-2 |
| 12 | Status bar | Deck | Sync, branch, counts, bell. | `size-statusbar 28 · caption` | `bell` | tl | r | -2,-2 |

### Screen · 4K · Overview, everything in view  (3840 x 2160; 3840 × 2160 · 100% scale · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Title bar | Deck | Mark, project, branch, account. Still 48px. | `size-titlebar 48 · surface-chrome` | `titlebar` | [0.6, 0.5] | l | 0,0 |
| 2 | Side rail | Deck | 56px at every size. Icons do not grow. | `size-rail 56 · accent-strong marker` | `railactive` | tl | l | -2,-2 |
| 3 | Tool window | Floor | 320px here. Wider only when labels need it. | `size-sidebar 320 · accent-subtle` | `rowsel` | [0.5, 0.5] | l | 0,0 |
| 4 | Canvas | Floor | Density holds. Controls stay 36px at any size. | `size-control 36 · space-8` | `head` | [0.15, 0.5] | l | 0,0 |
| 5 | Panel grid | Floor | Six across at 3840. Add columns, not size. | `grid 6 × 1fr · gap space-4` | `panel` | tl | l | 12,12 |
| 6 | Table | Floor | Twenty-eight rows visible. No pagination needed. | `border-subtle · rows 44px` | `table` | [0.02, 0.5] | l | 0,0 |
| 7 | Primary button | Lift | One per view, whatever the screen. | `accent · accent-edge` | `primary` | tl | r | -4,-4 |
| 8 | Short list | Floor | Short lists live in a Panel beside the Table. | `tk-panel · tk-row 36` | `queue` | tl | r | 10,10 |
| 9 | Code block | Void | Capped at 12 lines, then scrolls. | `surface-sunken · code 14 / 22` | `code` | [0.97, 0.5] | r | 0,0 |
| 10 | Inspector | Floor | Wider at 4K: 480px. Selection details and jobs. | `width 480 · surface-base` | `inspector` | [0.5, 0.45] | r | 0,0 |
| 11 | Right rail | Deck | Same three icons, same dot. | `size-rail 56 · accent dot` | `r2` | tl | r | -2,-2 |
| 12 | Status bar | Deck | 28px. Reads the same on any screen. | `size-statusbar 28 · caption` | `bell` | tl | r | -2,-2 |

### Screen · 4K · Split canvas with notices  (3840 x 2160; 3840 × 2160 · compare two builds · Night)

| Pin | Term | Layer | Why | Tokens | Anchor | At | Side | dx,dy |
|---|---|---|---|---|---|---|---|---|
| 1 | Split canvas | Floor | Compare two builds. Equal halves, one divider. | `border-subtle divider · space-8` | `splitA` | tr | l | 0,60 |
| 2 | Tool window | Floor | Picks what fills each half. | `size-sidebar 320 · accent-subtle` | `rowsel` | [0.5, 0.5] | l | 0,0 |
| 3 | Banner | Floor | Says what is still true. Stays until fixed. | `tk-banner--danger · space-3` | `banner` | [0.82, 0.5] | r | 0,0 |
| 4 | Half canvas | Floor | Same parts both sides, so differences stand out. | `Panel · Table · Code block` | `splitB` | [0.5, 0.62] | r | 0,0 |
| 5 | Toast | Float | Just happened. Top right, clear of the banner. | `surface-raised · shadow-popover` | `toast` | tr | r | -10,10 |
| 6 | Notice tray | Float | Rolls up from the bell. Keeps history. | `surface-raised · 220ms rise` | `tray` | tl | r | 20,10 |
| 7 | Status bar | Deck | Bell lives at the far right. | `size-statusbar 28 · caption` | `statusbar` | [0.1, 0.5] | l | 0,0 |

Note: the table's Pin column is the order in the spec list. On the original canvas the visible pin numbers were reassigned left-column-then-right-column, each top to bottom. The Handbook should renumber the same way at runtime.

### Screen-specific design notes
- **Phone · Builds list:** Title bar 56 (mark, project Switcher trigger, bell with accent dot), Tabs (Ember 2px underline on active), 72px rows with status at right with word, full-width large Primary (44, ledge kept), bottom Tab bar (64px, four items, accent marker).
- **Phone · Build detail with Action sheet:** Ghost back button (44px target) top left, success Banner, stacked Panels, code block on Void (`code-sm`, clips), Scrim (Void 62%), Action sheet (radius 16, 48px rows, no Kbd, Danger last in red after divider).
- **Phone · Notice tray:** Toast above the Scrim, tray rises from bottom with drag Handle (`border-strong`, 36 x 4), groups Today and Earlier (caption, Dim ink), unread Ember dots, rows with icon/title/message/time, Ghost "Mark all read" in the header.
- **1080p · Workspace:** full App shell with Tool window, Canvas, Right rail, Status bar. Wide screens add columns, never bigger controls.
- **1080p · Floating layers in context:** every layer open together for demonstration (in real use only one at a time): Nav menu (left, chrome-tinted), Switcher under the Title bar item (the Title bar left zone is widened so project and branch start at about x 348), Action menu, Toast, Tooltip, Peek, Notice tray.
- **Ultrawide · Pipeline, three panes:** stages in three panes side by side on a 21:9 screen.
- **4K · Overview:** everything in view, rows raised to 28 so the Table fills; controls stay 36px.
- **4K · Split canvas with notices:** two builds compared in a split Canvas plus Toast and Notice tray.
# PART 5: BUILD BRIEF FOR CLAUDE CODE: THE TOOLKIT HANDBOOK WEB APP

## 5.1 What you are building (and what you are not)
You are building the **Toolkit Handbook**: a small, self-hosted web app that **displays and manages the Toolkit style guide and design system**. It is a viewer, not a product. You are NOT building any of the owner's apps (Buildboard in the screens is only an example). Nobody logs in. There is no backend requirement.

The Handbook has three faces that all share one data set:
1. **Landscape**: the sprawling clickable storybook. One huge canvas of boards and annotated example screens. The user pans in all four directions (and zooms) with mouse drag, trackpad, wheel, touch and keyboard. Clicking things on it (boards, vocabulary cards, pins, callout cards, swatches) opens a dedicated Topic page.
2. **Topic pages**: one dedicated page per topic (colour, type, each vocabulary term, each screen, each layer...). Short line, then a large live picture, then details, then "see on the Landscape" and "read in the Bible".
3. **Bible**: the full written style guide (Parts 2, 3, 4, 7 of this file, rendered as navigable pages with a table of contents and search). Opened from a **Style Bible button fixed in the top-right corner of the app at all times**. It must be readable by agents: every page also has a **Copy as Markdown** button and the whole Bible is available as one raw file `bible.md` (a copy of this master file).

Audience: (a) AI agents learning how to build the owner's apps in this style, (b) the owner, visualising the core design and iterating on it.

## 5.2 Hard requirements (non-negotiable)
- **Plain HTML, CSS and JavaScript.** ES modules are fine. **No framework, no bundler, no build step, no TypeScript, no npm at runtime.** It must run by serving the folder statically (`python3 -m http.server`, nginx, GitHub Pages, any static host). A single `index.html` entry.
- **Self-hosted style:** no CDN, no Google Fonts, no external requests at all. Bundle IBM Plex Sans (400, 500, 600) and JetBrains Mono (400, 500) as local `.woff2` in `/assets/fonts/` with `@font-face` and `font-display: swap`, and local fallbacks as in the font stacks. (At dev time you may fetch the font files once from `@fontsource/ibm-plex-sans` and `@fontsource/jetbrains-mono` or the official releases, then commit them. The running app must not call out.)
- **The Handbook's own UI is built in Toolkit Night.** Use `tokens.css` and `bundle.css` (Appendix A and B, also in `companion/`) unchanged. No new colours, no hard-coded hex, no blue accent. Eat the dog food: if the Handbook needs a pattern that Toolkit lacks, add it to a clearly separated `handbook.css` using tokens, and list it in `ADDITIONS.md` so the owner can decide whether it joins the language.
- **Night is the default theme; Day is the toggle.** Store the choice in `localStorage` inside try/catch (it can throw). The theme toggle is a Toolkit Icon button with a Tooltip.
- **Toolkit Canvas is king.** Wherever this file or the companion files conflict, Canvas decisions win, then Night, then original Toolkit.
- **Do not invent style.** If the spec is silent, ask the owner. Do not restyle anything. Do not "improve" tokens.
- Works on desktop (mouse, trackpad, keyboard) and touch (one-finger pan, two-finger pinch zoom). Tested at 390 px wide, 1080p, ultrawide and 4K.
- Accessible: keyboard operable, visible 2px focus ring, `prefers-reduced-motion` respected, ARIA labels on icon buttons, contrast as tokens guarantee, all content reachable without the canvas (the Bible view and an "All topics" list).

## 5.3 Files you are given (the companion pack)
Alongside this file you get a `companion/` folder (also reproduced in Appendices A to F):
- `tokens.css`, `bundle.css`, `board.css` (Canvas board styles: pins, callout cards, swatches, vocab cards)
- `tokens.json` (structured tokens: colours with usage text, type styles, spacing, radius, size, shadows)
- `canvas.json` (board coordinates, section titles, sticky note)
- `callouts.json` (all callouts of every screen with term, layer, why, tokens, anchors)
- `boards/*.html`: the 15 boards as standalone HTML. Each one is a ready-made, self-contained fragment: a `<div class="sheet tk-root">` at its natural size (see `canvas.json` w and h) with inline layout, pins, leader lines and callout cards already placed. Screen boards carry `data-a="..."` anchors.
If the companion folder is missing, regenerate from the generator sources in Appendix E (Python 3 and Playwright with Chromium are needed only for measuring anchors; the boards are otherwise string templates).

## 5.4 Suggested file structure
```
toolkit-handbook/
  index.html                 shell: top bar, mounts the router outlet
  assets/
    fonts/*.woff2
    css/tokens.css           (verbatim, Appendix A)
    css/bundle.css           (verbatim, Appendix B)
    css/board.css            (Canvas board styles, from companion)
    css/handbook.css         (Handbook-only layout using tokens)
  boards/*.html              (15 standalone boards, from companion)
  data/
    tokens.json canvas.json callouts.json
    topics.json              (Part 6: every topic, see 5.6)
    search-index.json        (built by tools/build-index.mjs or at runtime)
  bible/bible.md             (copy of this master file)
  bible/pages/*.md           (one md per Bible page, split from the master file)
  js/
    main.js router.js store.js
    landscape.js             (pan/zoom engine)
    topic.js bible.js search.js theme.js md.js (tiny markdown renderer)
  ADDITIONS.md  README.md
```
Keep every JS file small and commented. Prefer data-driven rendering: pages are produced from `topics.json` and the Markdown, not hand-written HTML per page.

## 5.5 App shell: the Handbook's chrome (built from Toolkit regions)
Use Toolkit vocabulary for the Handbook itself:
- **Title bar (48px, `surface-chrome`)**: App mark "H" in `signature-mauve` on a keycap edge (propose mauve; confirm with owner), the app name **Toolkit Handbook**, a breadcrumb (Landscape / Topic name), a **Search** field (opens with `/` or Ctrl/Cmd+K), a theme toggle Icon button, and at the far **top-right a Secondary button with a book icon labelled "Style Bible"** (always visible, on every route, including mobile where it shrinks to an Icon button with Tooltip "Style Bible"). Clicking it opens the Bible. Keyboard shortcut `B`. It shows a Kbd keycap in its Tooltip.
- **Side rail (56px)** on the left with icon buttons: Landscape (map icon), Topics (list), Bible (book), Search. On touch (<640px) it becomes the bottom Tab bar (64px, max four items).
- **Tool window (280px)** opened by the rail: the topic tree (see Part 6), filter field, and "Boards" list that jumps the Landscape to a board.
- **Canvas** (the main area): the current route (Landscape, Topic page or Bible page).
- **Status bar (28px)**: zoom level and canvas coordinates (mono), current route, theme, version (`Toolkit Night 0.3.0 · Canvas`), and a Notice-tray bell (optional: used for "Copied" and "Link copied" notices; Toast for new, saved in tray).
- Use Toolkit components exactly as documented: Tabs, Panels (never "cards"), Status badges, Kbd, Tooltips, Toast, Banner, Inputs.
- One Primary button per view at most (peach). Typical: "Open topic" or "Copy as Markdown".

## 5.6 Routing and URLs
Hash routing, so any static host works and every view is linkable:
- `#/` or `#/landscape` the Landscape at last position.
- `#/landscape?x=1200&y=300&z=0.6` position and zoom; `#/landscape/board/Phone1Builds` fly to a board.
- `#/topic/<slug>` a Topic page (slugs in Part 6, e.g. `#/topic/keycap-edge`).
- `#/bible` the Bible home; `#/bible/<page-slug>` a Bible page; `#/bible/<page-slug>#<heading-id>` a heading.
- `#/search?q=...` search results.
Back and forward must work. Opening a Topic from the Landscape stores the view so Back returns to the same pan and zoom.

## 5.7 The Landscape (the sprawling, clickable storybook)
### Content
Reproduce `canvas.json` exactly: each board at its (x, y, w, h), the section titles (title1 text, 40/48px, `title-lg` style in `text-primary`; the large row titles), and the orange sticky note "How to read this canvas" at (-880, 300). Add a second sticky in the Handbook style: "Click any board, card or swatch for its topic page. Style Bible is top right."
Load boards by `fetch('boards/<name>.html')` and inject into an absolutely positioned wrapper (no iframes, so clicks, theme switching and measurement work). Inject lazily by viewport (IntersectionObserver or visibility test on pan end) to stay fast; show the board's title and size as a light placeholder frame (Void fill, Dim ink) until loaded. Always keep the frames present so layout never shifts.
Because all boards share `tokens.css` and `bundle.css`, setting `data-theme` on the Landscape root flips every board between Night and Day. Verify Day too.

### Navigation: four directions, naturally
- **Mouse:** drag on empty space (or Space+drag anywhere) pans; wheel/trackpad two-finger scroll pans vertically and horizontally (use deltaX and deltaY); Ctrl/Cmd+wheel or trackpad pinch zooms around the cursor; double-click a board to fit it.
- **Touch:** one-finger drag pans with inertia; two-finger pinch zooms about the midpoint; double-tap zooms to a board.
- **Keyboard:** arrow keys pan 120px (Shift = 480px); `+` `-` zoom; `0` fit all; `1` 100%; `[` and `]` previous and next board; `Home` goes to the Language row; `Esc` closes a floating layer.
- **Scrollbars:** none native. Instead draw a **minimap** (bottom-right, a Float surface: `surface-raised`, `shadow-popover`, `radius-lg`, 200x160) showing all boards as rectangles, the current viewport rectangle (Ember outline) and a drag handle. Click the minimap to jump. Also show horizontal and vertical position indicators on the canvas edges (thin `border-strong` bars) so the four-direction scroll is visible.
- Zoom range 0.05 to 2.0 (default fit-all on first visit). Smooth, GPU-friendly: one wrapper with `transform: translate3d(x,y,0) scale(z)` and `will-change: transform`; use requestAnimationFrame; clamp so at least part of the content stays visible with a 400px overscroll margin. Respect `prefers-reduced-motion` (no inertia, no fly animation).
- **Fly-to:** jumping to a board animates pan and zoom over 320ms ease-out to fit the board with 64px padding.
- Level of detail: below zoom 0.25, hide callout text on boards (CSS class on root) and show board titles larger so the map stays legible.
- A **row navigator** floating at top-center (Float surface, Tabs): Language · Vocabulary · Phone · 1080p · Ultrawide · 4K. Clicking flies to that row.

### Interactivity on the Landscape (clickable topics)
Everything meaningful is a hotspot (cursor pointer, hover = outline in `accent-strong` and a Tooltip "Open topic: <name>"):
- **Board frame / title** → the board's topic page (`#/topic/board-<id>`).
- **Language swatches** (colour tokens), **type samples**, **button samples**, **theme comparison** → the matching topic (`colour-<token-family>`, `type-<role>`, `button-<kind>`, `themes`).
- **Vocabulary cards** (23) → `#/topic/<term-slug>` (Part 6 mapping).
- **Callout cards `.co` and pins `.pin`** on every screen → the topic for the card's **term** (Part 6 mapping by term text). Hovering a card highlights its pin, leader line and anchor element on the screen (and the reverse). Pin and card have a shared index: derive it from the DOM order (`.pin` numbers) or `callouts.json`.
- **Elements with `data-a`** on screen boards → the callout topic for that anchor.
Do not make plain text selectable-draggable conflict: drag starts a pan unless the pointer went down on a hotspot and moved less than 4px (then it is a click).
Provide the **"Topics near here"** floating list (bottom-left Float surface) that lists the topics of boards currently in view; keyboard users can tab through it and open each.

## 5.8 Topic pages
One dedicated page per topic, generated from `topics.json` plus the Bible Markdown. Template (this is Toolkit's own rule: short line, image, details):
1. **Title** (`title-lg`) + kicker (mono caps, accent-text: layer or group, e.g. `DECK`) + one **short line** (`prose`).
2. **Large live picture:** the topic's mock rendered live from its `mock` markup (from Part 3 / `vocabpages`) or a crop of the relevant board region (use the anchor), shown on its proper layer background, with a **Night / Day** segmented toggle and, where it has states, a state switcher (rest, hover, pressed, disabled, focus).
3. **Details** in short lists: description, rules (do, don't), **Tokens** (chips in `code-sm`, each clickable to its colour/space topic), and exact class names / markup (copy button).
4. **Where it appears:** a list of screens that use it (from `callouts.json` by term) with thumbnails; each link flies the Landscape to that board and flashes the pin.
5. **Related topics** (previous/next, siblings, "never confuse with").
6. Footer actions: **Show on Landscape** (Secondary), **Read in Bible** (Secondary), **Copy as Markdown** (Primary, one per view), **Copy link**.
Topic pages can be opened as a right-hand **Inspector** over the Landscape (so the owner keeps their place) and as a full page. Provide both: click opens the Inspector (Sheet on touch); the "Open full page" button navigates to `#/topic/<slug>`. Esc closes the Inspector.

## 5.9 The Bible
- A reading view with a left **Tool window** table of contents (Parts and sections of this file, collapsible), the page in the Canvas (max 70ch for prose, wide for tables, code blocks on Void), and a right **Inspector** "On this page" outline.
- Render Markdown with a tiny built-in renderer (headings with ids, tables, lists, code fences with copy buttons, bold, inline code, links). Escape HTML in text; allow fenced ` ```html ` blocks to render as **code** (never inject) with an optional "Preview" tab that renders the snippet live inside a Toolkit-styled sandbox div.
- Split `bible.md` into pages by `# PART` and `## x.y` headings at build time (a script in `tools/`, plain Node or Python) or at runtime. Pages: Read this first, Intent and history, Style Bible (colour, type, space, keycap, states, layout, layers, writing, icons), Vocabulary (23 items, each its own anchor), Screens (each screen with its callout table), Handbook build brief, Topic map, Acceptance, Appendices.
- **Copy as Markdown** on every page and a **Download bible.md** button. Add a **"For agents"** panel at the top of the Bible home: "Start with Part 0.1, 2 and 3. When building an app, use tokens only, use Vocabulary names, run the Part 7.3 checklist." with the copy-prompt button for the prompt in 0.1.
- The Style Bible button (top-right) goes to `#/bible` and remembers the last page you read.
- Search spans Bible, topics and callouts (see 5.10).

## 5.10 Search
Client-side, no libraries: build an inverted index at load (title boost x5, headings x3, body x1) from `topics.json`, Bible pages and callouts; fuzzy prefix match; results grouped (Topics, Bible, Callouts, Tokens). Token search: typing a token name (`surface-chrome`) or a hex finds the token topic. Arrow keys move through results; Enter opens. Show results as a Float Popover under the Search field (surface-raised, shadow-popover, edge-light), status words never needed here.

## 5.11 Data model (all content in JSON; markup lives in files)
```json
// topics.json
{ "version":"1.0",
  "groups":[ {"id":"language","title":"Language","topics":["colour","type","keys-and-signals","themes", ...]}, ... ],
  "topics":{
    "keycap-edge":{
      "title":"Keycap edge","group":"night-terms","order":7,
      "short":"A 2px ledge means press me.",
      "layer":null,
      "description":"...", "rules":["..."], "dont":["..."],
      "tokens":["accent-edge","border-strong","danger-fg"],
      "classes":["tk-button--primary", "..."],
      "mock":"<html fragment or file ref>",
      "boards":["Keys","Phone1Builds"],
      "related":["button-primary","kbd"],
      "bible":"2.7",
      "terms":["Keycap edge"]    // matches callout term strings (case-insensitive)
    } } }
```
- `callouts.json` is an array of screens: `{kind,title,sub,w,h,specs:[{a,at,term,layer,why,tok,side,dx,dy}]}`. Map `terms` in topics to callouts to build "Where it appears".
- Everything the owner will edit later (a token value, a rule, a term) must live in `tokens.json`, `topics.json`, `bible/pages/*.md` or the boards, never hard-coded in JS. The owner should be able to change a hex in `tokens.json` and regenerate `tokens.css` with a script (`tools/tokens-to-css.mjs`) and see every board update.

## 5.12 Build phases (stop and show the owner after each)
1. **Skeleton:** index.html, fonts, tokens.css and bundle.css, shell (Title bar with the top-right Style Bible button, Side rail, Status bar), theme toggle, hash router with empty pages. Screenshot at 390, 1080p, 4K in Night and Day.
2. **Landscape engine:** place the 15 boards from `canvas.json` (loaded from `boards/`), pan and zoom (mouse, touch, keyboard), minimap, row navigator, fly-to. No hotspots yet. Measure frame rate while panning: aim 60fps.
3. **Hotspots + Topic pages:** topics.json for all topics in Part 6, hover linking pins/cards, Inspector and full-page topic template, "Where it appears".
4. **Bible:** split the master file into pages, renderer, TOC, copy and download, For agents panel, token and class tables.
5. **Search, polish, a11y:** index, keyboard, focus rings, reduced motion, Day theme check, 390px layout, empty states, error states (a missing board shows a Banner with Retry).
6. **Acceptance:** run Part 7. Write README (how to serve, how to update tokens and content, how to add a topic or board).

## 5.13 Performance and robustness
- Total weight under 3MB excluding fonts. Lazy-load boards. Debounce resize. Avoid layout thrash: measure once, cache.
- No console errors. If `fetch` fails (opened via `file://`), show a Banner explaining to serve the folder, with the one-line command.
- Persist: theme, last Landscape position, last Bible page, sidebar open state (all in try/catch localStorage).
- Print stylesheet for Bible pages (Day theme, no chrome).

## 5.14 Managing and iterating the style (the "managed" part)
The owner wants to iterate the design in this app and keep the guide current. Provide:
- A **Tokens** topic with a **live editor** for colour tokens (Night and Day columns): each token a swatch, hex Input, and contrast ratio badge against its common surfaces (Status badge: Passing or Failing, with the word). Edits apply live to `:root` and every board; **Export** downloads updated `tokens.json` and `tokens.css`; **Reset** reverts. Edits are local until exported; show a Banner "You have unexported changes".
- A **Changelog** page (from Appendix F) and a "Propose a change" Panel that opens a prefilled Markdown note the owner can paste into a prompt to Claude (text only; no backend).
- A visible **version** (Toolkit Night 0.3.0, Canvas) in the Status bar, read from `tokens.json`.
- `ADDITIONS.md` for any Handbook-only pattern.

## 5.15 Out of scope
Authentication, a CMS, a database, server code, building the owner's actual apps, analytics, any external request.
# PART 6: TOPIC MAP (every dedicated page the Handbook must have)

Slugs are the URLs (`#/topic/<slug>`). Each topic page follows the template in 5.8. "Bible" = where its text lives in this file. Items marked (mock) have live mock markup in Part 3.

## 6.1 Language topics
| Slug | Title | Content | Bible |
|---|---|---|---|
| colour | Colour | Cappuccino palette by role, all tokens both themes | 2.3 |
| depth-layers | Depth layers | Void, Deck, Floor, Lift, Float with the nearer-is-lighter rule | 2.3, 3 (01) |
| surfaces | Surfaces | surface-* tokens, what sits where | 2.3 |
| ink | Ink | text-* levels and contrast | 2.3 |
| ember | Ember | accent-* set | 2.3 |
| signal | Signal | success/attention/danger/done/neutral and words | 2.3 |
| signatures | Signatures | the four per-app colours | 2.3 |
| lines | Lines | border-subtle, border-strong, focus-ring | 2.3 |
| type | Type | families, 11 roles, rules, samples | 2.4 |
| type-roles | Type roles (one sub-topic per role: title-lg, title, heading, prose, body, control, notice, label, caption, code, code-sm) | `type-<role>` | 2.4 |
| space | Space | space-1 to space-12, 4px grid | 2.5 |
| radius | Radius | 4 / 6 / 10 / full | 2.5 |
| sizes | Sizes | control 28/36/44, shell sizes | 2.5 |
| shadows-glows | Shadows and glows | edge-light, glow-ember, glow-signal, shadow-popover | 2.6 |
| keys-and-signals | Keys and signals | buttons in all states, Kbd, badges | 2.7 |
| states-and-focus | States and focus | hover, selected, focus, disabled, motion | 2.8 |
| layout-and-touch | Layout and touch | App shell, under 640px adaptations, wide screens | 2.9 |
| floating-layers | Floating layers | what goes where table, shared behaviour | 2.10 |
| writing | Writing | content rules | 2.11 |
| icons | Icons | stroke rules and the provisional set | 2.12, App. E |
| themes | Themes | Night vs Day side by side | 2.2 |
| tokens | Tokens (live editor, 5.14) | all tokens, contrast badges, export | 2.3 to 2.6, App. A, C |
| do-and-dont | Do and don't | rules summary | 2.13 |
| history | History of decisions | chronological with owner reasons | 1.4 |
| changelog | Changelog | Appendix F | App. F |

## 6.2 Button topics
`button-primary`, `button-secondary`, `button-ghost`, `button-danger`, `button-confirm`, `button-icon` (each with all states and sizes sm/default/lg).

## 6.3 Vocabulary topics (23, with mocks)
| Slug | Title | Source item |
|---|---|---|
| depth | Depth: Void, Deck, Floor, Lift, Float | 01 |
| edge-light | Edge light | 02 |
| ember-term | Ember | 03 |
| ember-glow | Ember glow | 04 |
| signal-term | Signal and Signal glow | 05 |
| ink-term | Ink | 06 |
| keycap-edge | Keycap edge | 07 |
| kbd | Kbd | 08 |
| title-bar | Title bar | 09 |
| toolbar | Toolbar | 10 |
| side-rail | Side rail | 11 |
| tool-window | Tool window | 12 |
| canvas | Canvas | 13 |
| panel | Panel | 14 |
| right-rail-and-inspector | Right rail and Inspector | 15 |
| status-bar | Status bar | 16 |
| nav-menu | Nav menu | 17 |
| action-menu | Action menu | 18 |
| switcher | Switcher | 19 |
| tooltip-and-peek | Tooltip and Peek | 20 |
| notice-tray | Notice tray | 21 |
| toast-and-banner | Toast and Banner | 22 |
| status-badge | Status badge | 23 |

## 6.4 Additional component topics (appear in screens)
| Slug | Title | Notes |
|---|---|---|
| row | Row | list row: 56 desktop, 72 touch, border-subtle, selected wash + 3px marker |
| table | Table | plain rows, mono hashes, dense rows 28, selected row Ember wash; wide screens add rows not size |
| tabs | Tabs | 36px, 2px Ember underline on active |
| tab-bar | Tab bar | touch Side rail, 64px, four items |
| code-block | Code block | Void, `code` 14/22, `code-sm` on touch |
| scrim | Scrim | Void at 62% behind sheets |
| popover | Popover | filters, pickers |
| dialog | Dialog and Sheet | blocks the app; confirm button |
| empty-state | Empty state | body text + one action |
| field-input | Field and Input | glow-ember on focus |
| toolbar | Toolbar | see 10 |

## 6.5 Board and screen topics (one each, from canvas.json)
Slug pattern `board-<BoardId>` for the 15 boards: Main, Type, Keys, Themes, VocabNightTerms, VocabAppRegions, VocabLayers, Phone1Builds, Phone2Detail, Phone3Notices, Desk1080Workspace, Desk1080Layers, Ultrawide, UHD4KOverview, UHD4KSplit. Each shows the whole board, its purpose, resolution rules, and the table of its callouts (Part 4.6), with each row linking to its term topic.

## 6.6 Callout term to topic mapping (the 43 terms used on the screens)
| Callout term | Topic slug |
|---|---|
| Action menu | action-menu |
| Action sheet | action-menu |
| Back | button-ghost |
| Banner | toast-and-banner |
| Bell | notice-tray |
| Canvas | canvas |
| Code block | code-block |
| Danger item | action-menu |
| Ghost action | button-ghost |
| Group label | notice-tray |
| Half canvas | canvas |
| Handle | notice-tray |
| Inspector | right-rail-and-inspector |
| Kbd | kbd |
| Nav menu | nav-menu |
| No Kbd | kbd |
| Notice bell | notice-tray |
| Notice row | notice-tray |
| Notice tray | notice-tray |
| Panel | panel |
| Panel grid | panel |
| Panel row | panel |
| Peek | tooltip-and-peek |
| Primary button | button-primary |
| Primary, large | button-primary |
| Right rail | right-rail-and-inspector |
| Row | row |
| Scrim | scrim |
| Short list | tool-window |
| Side rail | side-rail |
| Split canvas | canvas |
| Status badge | status-badge |
| Status bar | status-bar |
| Switcher | switcher |
| Switcher trigger | switcher |
| Tab bar | tab-bar |
| Table | table |
| Tabs | tabs |
| Title bar | title-bar |
| Toast | toast-and-banner |
| Tool window | tool-window |
| Tooltip | tooltip-and-peek |
| Unread dot | notice-tray |

## 6.7 Home page of the Landscape and "Start here" topic
A `start-here` topic (also the Bible home): what Toolkit is in 5 lines, the five rules of the look (2.1), a picture of one full screen (Phone1Builds or Desk1080Workspace) with a few numbered callouts, and the quick picks table (3.4). It also has the "For agents" instructions and the copy-prompt button.
# PART 7: ACCEPTANCE, AGENT CHECKLIST AND UPDATE WORKFLOW

## 7.1 Acceptance checklist for the Handbook (all must pass)
Navigation
- [ ] Landscape pans in four directions by mouse drag, wheel/trackpad (both axes), touch drag with inertia, and arrow keys.
- [ ] Pinch/Ctrl-wheel zoom about the pointer; `+`/`-`/`0`/`1` work; zoom range 0.05 to 2.0.
- [ ] Minimap shows all 15 boards and the viewport, and click-to-jump works.
- [ ] Row navigator flies to Language, Vocabulary, Phone, 1080p, Ultrawide, 4K.
- [ ] Board positions match canvas.json exactly (spot check Phone3Notices at 2572, 3876 and UHD4KSplit at 5552, 9560).
- [ ] 60fps panning on a mid laptop at zoom 0.3 with all boards loaded.
Clickability
- [ ] Every vocabulary card, callout card, pin, swatch and board frame opens a topic (Inspector first, full page via button).
- [ ] All 43 callout terms resolve to an existing topic (Part 6.6). No dead links.
- [ ] Hovering a card highlights its pin and anchor, and the reverse.
Pages
- [ ] Every topic in Part 6 exists, with short line, live picture, details, tokens, where it appears, related.
- [ ] Night/Day toggle on topic pictures and on the whole app. Day looks right everywhere.
Bible
- [ ] **A Style Bible button is visible in the top-right corner on every route and viewport** (an Icon button with Tooltip at <640px).
- [ ] Bible has TOC, On-this-page outline, tables rendered, code blocks with Copy, Copy as Markdown, Download bible.md, "For agents" panel.
- [ ] Search finds terms, tokens, hex values and Bible headings.
Style fidelity
- [ ] The Handbook's own UI uses only tokens and `tk-*` components. No hex in handbook.css. No blue. One Primary per view.
- [ ] Fonts load from /assets/fonts only. DevTools Network shows zero external requests.
- [ ] Focus ring visible everywhere. `prefers-reduced-motion` honoured. Contrast pass.
- [ ] Controls are 36px (44px under 640px). Rows 72px on touch. Layers follow "nearer is lighter".
Robustness
- [ ] Works served statically with no build. Clear Banner if opened via file://.
- [ ] No console errors. localStorage failures are caught.
- [ ] README explains serving, updating tokens, adding a topic, adding a board.

## 7.2 Screenshots to produce for the owner
Landscape fit-all (Night and Day); Landscape zoomed on Phone1Builds with a card hovered; Topic Inspector for Keycap edge; full Topic page for Notice tray; Bible home with the Style Bible button visible top-right; 390px mobile Landscape and mobile Bible.

## 7.3 Agent checklist: building any of the owner's apps in this style
An agent building an app (not the Handbook) must, before delivering:
1. Include `tokens.css` and `bundle.css` verbatim; set `data-theme="dark"` by default and support `"light"`.
2. Build the App shell: Title bar 48, Toolbar 52, Side rail 56, Tool window 280, Canvas, optional Inspector/Right rail 56, Status bar 28. Under 640px: Tab bar, Sheets, 44px controls.
3. Use only token colours. Pick the app's Signature (mauve, teal, pink or blue) for the App mark and Title bar dot only.
4. One Primary button per view. Keycap edge on Primary, Secondary, Danger, Confirm only. Ghost and Icon buttons have no ledge.
5. Status = colour + word. Attention yellow, Danger red, Done mauve, Success green.
6. Fonts: IBM Plex Sans for words, JetBrains Mono for code, numbers, hashes. Roles by context. Weights 400/500/600.
7. Layers: Nav menu left (places), Action menu right (actions), Switcher top (one object type), Tooltip 400ms, Peek 700ms, Notice tray from the bell, Toast for events. One at a time. Esc closes.
8. Layers obey nearer-is-lighter; Float = raised + shadow-popover + edge-light; Panels are flat with border-subtle, never "cards".
9. Writing: sentence case, verb-first buttons, no emoji, no "successfully", no "!" on system messages.
10. Check Day and Night, 390px and 1080p, keyboard focus, reduced motion.
11. Name things with the Vocabulary. Refer to Part 3 when unsure. Ask the owner if the spec is silent.

## 7.4 Update workflow (how the style stays managed)
1. Change the decision in the Handbook (Tokens editor or topics/Markdown). 
2. Export `tokens.json` and `tokens.css`; replace the files; bump version (patch for a value tweak, minor for a new token/term/component, major for App shell change or removal) and add a changelog entry (Appendix F style, list renamed terms with old names).
3. Update the affected boards and callouts; re-run contrast checks (`scripts/tokens.py`, Appendix E) and require `fails: 0`.
4. Update this master file (Bible) so agents read the new rule. Last-built canvas stays king.

## 7.5 Known observations and open items
- Lift and Float look visually close in Night; the owner may want a clearer gap.
- Ultrawide, 4K and 1080p screens use placeholder Buildboard data.
- The interactive Live shell (from Toolkit and Night, Appendix E `live.py`) was not ported to the Canvas; optionally add it to the Handbook as a "Live shell" topic.
- Carried-over component previews were not individually re-verified in dark.
- Icon set is provisional. Forms, dense data tables, empty and loading states, motion detail not yet designed.
# APPENDICES

Verbatim sources. Where Part 2 to 4 summarise, these are exact. Fenced with ~~~~ so inner backticks are safe.

## APPENDIX A: tokens.css (Toolkit Night, authoritative, both themes)
### File: `night/project/tokens.css`
~~~~css
/* Toolkit Night — generated from tokens.json */
:root, [data-theme="dark"] {
  --surface-base: #1f1b19;
  --surface-chrome: #181513;
  --surface-sunken: #120f0e;
  --surface-raised: #29231f;
  --surface-hover: #2f2824;
  --border-subtle: #352e2a;
  --border-strong: #857769;
  --text-primary: #ede3d9;
  --text-secondary: #d2c5b8;
  --text-muted: #b8aa9c;
  --text-disabled: #6e6259;
  --accent: #fa9d5f;
  --accent-hover: #fcb17f;
  --accent-edge: #b85c22;
  --on-accent: #1a120d;
  --accent-strong: #fa9d5f;
  --accent-text: #fa9d5f;
  --accent-subtle: #40291b;
  --focus-ring: var(--accent-strong);
  --success-fg: #a6e3a1;
  --success-subtle: #21301f;
  --attention-fg: #f9e2af;
  --attention-subtle: #363019;
  --danger-fg: #f38ba8;
  --danger-subtle: #3d2328;
  --danger: #f38ba8;
  --on-danger: #120f0e;
  --done-fg: #cba6f7;
  --done-subtle: #30263d;
  --neutral-subtle: #2f2824;
  --signature-mauve: #cba6f7;
  --signature-teal: #94e2d5;
  --signature-pink: #f5c2e7;
  --signature-blue: #89b4fa;
  --edge-light: inset 0 1px 0 rgba(255, 240, 225, 0.07);
  --glow-ember: 0 0 0 1px rgba(250, 157, 95, 0.55), 0 0 18px rgba(250, 157, 95, 0.35);
  --glow-signal: 0 0 12px rgba(166, 227, 161, 0.35);
  --shadow-popover: 0 6px 20px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(237, 227, 217, 0.08);
}
[data-theme="light"] {
  --surface-base: #f6f1ea;
  --surface-chrome: #eee7dd;
  --surface-sunken: #e5dccf;
  --surface-raised: #fcfaf6;
  --surface-hover: #e9e1d5;
  --border-subtle: #d9cfc1;
  --border-strong: #827365;
  --text-primary: #4a3e35;
  --text-secondary: #5c4f44;
  --text-muted: #665848;
  --text-disabled: #a3968a;
  --accent: #f28a4a;
  --accent-hover: #f59c63;
  --accent-edge: #b9500e;
  --on-accent: #2a1b12;
  --accent-strong: #b9500e;
  --accent-text: #9c440c;
  --accent-subtle: #f9dcc6;
  --focus-ring: var(--accent-strong);
  --success-fg: #246518;
  --success-subtle: #d9ebcf;
  --attention-fg: #6e5200;
  --attention-subtle: #f1e6bd;
  --danger-fg: #b80d32;
  --danger-subtle: #f6d6d9;
  --danger: #c40e35;
  --on-danger: #ffffff;
  --done-fg: #7429d6;
  --done-subtle: #e9dcf7;
  --neutral-subtle: #e5dccf;
  --signature-mauve: #8839ef;
  --signature-teal: #127c82;
  --signature-pink: #b6458f;
  --signature-blue: #1e66f5;
  --edge-light: inset 0 1px 0 rgba(255, 255, 255, 0.7);
  --glow-ember: 0 0 0 1px rgba(185, 80, 14, 0.5);
  --glow-signal: 0 0 0 1px rgba(36, 101, 24, 0.4);
  --shadow-popover: 0 4px 16px rgba(74, 62, 53, 0.16), 0 0 0 1px rgba(74, 62, 53, 0.08);
}
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 10px;
  --radius-full: 999px;
  --size-control-sm: 28px;
  --size-control: 36px;
  --size-control-lg: 44px;
  --size-titlebar: 48px;
  --size-toolbar: 52px;
  --size-statusbar: 28px;
  --size-rail: 56px;
  --size-sidebar: 280px;
  --font-sans: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}
.title-lg { font-family: var(--font-sans); font-size: 28px; line-height: 36px; font-weight: 600; letter-spacing: -0.01em; }
.title { font-family: var(--font-sans); font-size: 20px; line-height: 28px; font-weight: 600; }
.heading { font-family: var(--font-sans); font-size: 15px; line-height: 22px; font-weight: 600; }
.prose { font-family: var(--font-sans); font-size: 17px; line-height: 28px; font-weight: 400; }
.body { font-family: var(--font-sans); font-size: 15px; line-height: 24px; font-weight: 400; }
.control { font-family: var(--font-sans); font-size: 14px; line-height: 20px; font-weight: 500; }
.notice { font-family: var(--font-sans); font-size: 14px; line-height: 20px; font-weight: 400; }
.label { font-family: var(--font-sans); font-size: 13px; line-height: 18px; font-weight: 500; }
.caption { font-family: var(--font-sans); font-size: 12px; line-height: 16px; font-weight: 500; letter-spacing: 0.02em; }
.code { font-family: var(--font-mono); font-size: 14px; line-height: 22px; font-weight: 400; }
.code-sm { font-family: var(--font-mono); font-size: 13px; line-height: 18px; font-weight: 400; }

~~~~

## APPENDIX B: bundle.css (every `tk-*` component class, authoritative)
### File: `night/project/components/bundle.css`
~~~~css
@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap");

/* Toolkit components: class names follow the Vocabulary (tk-<term>). */

.tk-root { font-family: var(--font-sans); color: var(--text-primary); background: var(--surface-base); -webkit-font-smoothing: antialiased; }
.tk-root *, .tk-root *::before, .tk-root *::after { box-sizing: border-box; }
.tk-root :focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }

/* Button */
.tk-button { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
  height: var(--size-control); padding: 0 var(--space-4); border-radius: var(--radius-md);
  font: 500 14px/20px var(--font-sans); border: 1px solid transparent; cursor: pointer;
  transition: background-color 120ms ease-out, border-color 120ms ease-out, transform 80ms ease-out, box-shadow 80ms ease-out; white-space: nowrap; }
/* The keycap edge: a 2px ledge under solid and outlined Buttons. Pressing pushes the key down onto it. */
.tk-button--primary, .tk-button--secondary, .tk-button--danger, .tk-button--danger-confirm { padding-bottom: 2px; }
.tk-button--primary:active, .tk-button--secondary:active, .tk-button--danger:active, .tk-button--danger-confirm:active { transform: translateY(1px); box-shadow: none; }
.tk-button--primary { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 -2px 0 var(--accent-edge); font-weight: 600; }
.tk-button--primary:hover { background: var(--accent-hover); }
.tk-button--secondary { background: var(--surface-raised); color: var(--text-primary); border-color: var(--border-strong); box-shadow: inset 0 -2px 0 var(--border-strong); }
.tk-button--secondary:hover { background: var(--surface-hover); }
.tk-button--ghost { background: transparent; color: var(--text-primary); }
.tk-button--ghost:hover { background: var(--surface-hover); }
.tk-button--danger { background: transparent; color: var(--danger-fg); border-color: var(--danger-fg); box-shadow: inset 0 -2px 0 var(--danger-fg); }
.tk-button--danger:hover { background: var(--danger-subtle); }
.tk-button--danger-confirm { background: var(--danger); color: var(--on-danger); box-shadow: inset 0 -2px 0 var(--danger-fg); font-weight: 600; }
.tk-button--sm { height: var(--size-control-sm); padding: 0 var(--space-3); }
.tk-button--lg { height: var(--size-control-lg); padding: 0 var(--space-5); }
.tk-button--icon { width: var(--size-control); padding: 0; }
.tk-button:disabled { box-shadow: none; transform: none; background: transparent; color: var(--text-disabled); border-color: var(--border-subtle); cursor: not-allowed; }
.tk-button svg { width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }

/* Status badge */
.tk-status { display: inline-flex; align-items: center; gap: var(--space-1); height: 22px; padding: 0 var(--space-2);
  border-radius: var(--radius-sm); font: 500 13px/18px var(--font-sans); }
.tk-status::before { content: ""; width: 6px; height: 6px; border-radius: var(--radius-full); background: currentColor; }
.tk-status--success { background: var(--success-subtle); color: var(--success-fg); }
.tk-status--attention { background: var(--attention-subtle); color: var(--attention-fg); }
.tk-status--danger { background: var(--danger-subtle); color: var(--danger-fg); }
.tk-status--done { background: var(--done-subtle); color: var(--done-fg); }
.tk-status--neutral { background: var(--neutral-subtle); color: var(--text-secondary); }

/* App shell */
.tk-app-shell { display: grid; grid-template-rows: var(--size-titlebar) var(--size-toolbar) 1fr var(--size-statusbar);
  grid-template-columns: var(--size-rail) var(--size-sidebar) 1fr; height: 100%; min-height: 480px;
  background: var(--surface-sunken); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); overflow: hidden; }
.tk-title-bar { grid-column: 1 / -1; display: flex; align-items: center; gap: var(--space-3); padding: 0 var(--space-4);
  background: var(--surface-chrome); border-bottom: 1px solid var(--border-subtle); }
.tk-app-mark { width: 28px; height: 28px; border-radius: var(--radius-md); display: grid; place-items: center;
  font: 600 15px/1 var(--font-sans); color: var(--surface-raised); box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.25); }
.tk-signature-dot { width: 8px; height: 8px; border-radius: var(--radius-full); }
.tk-toolbar { grid-column: 1 / -1; display: flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-4);
  background: var(--surface-chrome); border-bottom: 1px solid var(--border-subtle); }
.tk-toolbar__spacer { flex: 1; }
.tk-side-rail { display: flex; flex-direction: column; align-items: center; gap: var(--space-2); padding: var(--space-2) 0;
  background: var(--surface-chrome); border-right: 1px solid var(--border-subtle); }
.tk-side-rail .tk-button { position: relative; color: var(--text-secondary); }
.tk-side-rail .is-active { background: var(--accent-subtle); color: var(--text-primary); }
.tk-side-rail .is-active::before { content: ""; position: absolute; left: -10px; top: 8px; bottom: 8px; width: 2px; border-radius: 2px; background: var(--accent-strong); }
.tk-tool-window { background: var(--surface-base); border-right: 1px solid var(--border-subtle); padding: var(--space-4); overflow: hidden; }
.tk-canvas { background: var(--surface-base); padding: var(--space-6); overflow: hidden; }
.tk-status-bar { grid-column: 1 / -1; display: flex; align-items: center; gap: var(--space-4); padding: 0 var(--space-4);
  background: var(--surface-chrome); border-top: 1px solid var(--border-subtle); color: var(--text-muted);
  font: 500 12px/16px var(--font-sans); letter-spacing: 0.02em; }
.tk-row { display: flex; align-items: center; gap: var(--space-2); height: var(--size-control); padding: 0 var(--space-3);
  border-radius: var(--radius-md); font: 500 14px/20px var(--font-sans); color: var(--text-secondary); }
.tk-row { position: relative; }
.tk-row.is-selected { background: var(--accent-subtle); color: var(--text-primary); }
.tk-row.is-selected::before { content: ""; position: absolute; left: 0; top: 8px; bottom: 8px; width: 3px; border-radius: 0 2px 2px 0; background: var(--accent-strong); }
.tk-panel { background: var(--surface-base); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); padding: var(--space-4); }

@media (max-width: 640px) {
  .tk-button { height: var(--size-control-lg); }
}

/* Preview helpers: show both themes side by side */
.tk-duo { display: grid; grid-template-columns: 1fr; gap: 0; }
.tk-duo > .tk-root { padding: var(--space-5); min-width: 0; }
.tk-stack > .tk-root { padding: var(--space-5); }
.tk-theme-tag { font: 500 12px/16px var(--font-sans); letter-spacing: 0.02em; color: var(--text-muted); margin: 0 0 var(--space-3); }

/* Link and code */
.tk-link { color: var(--accent-text); text-decoration: underline; text-underline-offset: 3px; }
.tk-code-block { font: 400 14px/22px var(--font-mono); background: var(--surface-sunken); border-radius: var(--radius-md); padding: var(--space-3) var(--space-4); color: var(--text-primary); }
.tk-code-inline { font: 400 13px/18px var(--font-mono); background: var(--surface-sunken); border-radius: var(--radius-sm); padding: 1px 6px; }

/* Input */
.tk-field { display: grid; gap: var(--space-2); }
.tk-field > span { font: 500 13px/18px var(--font-sans); color: var(--text-secondary); }
.tk-input { height: var(--size-control); padding: 0 var(--space-4); border: 1px solid var(--border-strong); border-radius: var(--radius-md);
  background: var(--surface-base); color: var(--text-primary); font: 500 14px/20px var(--font-sans); }
.tk-input::placeholder { color: var(--text-muted); font-weight: 400; }

/* Tabs */
.tk-tabs { display: flex; gap: var(--space-1); border-bottom: 1px solid var(--border-subtle); }
.tk-tab { position: relative; height: var(--size-control); padding: 0 var(--space-3); display: inline-flex; align-items: center;
  font: 500 14px/20px var(--font-sans); color: var(--text-secondary); }
.tk-tab.is-active { color: var(--text-primary); }
.tk-tab.is-active::after { content: ""; position: absolute; left: var(--space-2); right: var(--space-2); bottom: -1px; height: 2px; background: var(--accent-strong); border-radius: 2px; }

/* Notice: Toast and Banner */
.tk-toast { display: flex; gap: var(--space-3); align-items: flex-start; background: var(--surface-raised); box-shadow: var(--shadow-popover);
  border-radius: var(--radius-lg); padding: var(--space-4); max-width: 360px; }
.tk-toast__title { font: 600 15px/22px var(--font-sans); }
.tk-toast__msg { font: 400 14px/20px var(--font-sans); color: var(--text-secondary); }
.tk-notice-icon { flex: none; width: 20px; height: 20px; margin-top: 1px; }
.tk-banner { display: flex; gap: var(--space-3); align-items: center; padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); font: 400 14px/20px var(--font-sans); }
.tk-banner--attention { background: var(--attention-subtle); color: var(--attention-fg); }
.tk-banner--danger { background: var(--danger-subtle); color: var(--danger-fg); }
.tk-banner--success { background: var(--success-subtle); color: var(--success-fg); }
.tk-banner b { font-weight: 600; }

/* ---------- Floating layers (0.3.0) ---------- */

/* Kbd: a tiny keycap for shortcuts */
.tk-kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 5px 1px;
  font: 500 11px/1 var(--font-mono); color: var(--text-secondary); background: var(--surface-base);
  border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); box-shadow: inset 0 -1px 0 var(--border-strong); }

/* Nav menu: LEFT floating menu. Places you go (nouns). Roomy, chrome-tinted, accent marker. */
.tk-nav-menu { width: 264px; background: var(--surface-chrome); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-popover); padding: var(--space-2); display: grid; gap: 2px; }
.tk-nav-menu__search { margin: 2px 2px var(--space-2); }
.tk-nav-menu__group { font: 500 12px/16px var(--font-sans); letter-spacing: 0.02em; color: var(--text-muted); padding: var(--space-3) var(--space-3) var(--space-1); }
.tk-nav-item { position: relative; display: flex; align-items: center; gap: var(--space-3); height: var(--size-control); padding: 0 var(--space-3);
  border-radius: var(--radius-md); font: 500 14px/20px var(--font-sans); color: var(--text-secondary); cursor: pointer; }
.tk-nav-item:hover { background: var(--surface-hover); color: var(--text-primary); }
.tk-nav-item.is-current { background: var(--accent-subtle); color: var(--text-primary); }
.tk-nav-item.is-current::before { content: ""; position: absolute; left: 0; top: 8px; bottom: 8px; width: 3px; border-radius: 0 2px 2px 0; background: var(--accent-strong); }
.tk-nav-item__count { margin-left: auto; font: 400 12px/16px var(--font-mono); color: var(--text-muted); }
.tk-nav-item svg, .tk-action-item svg { width: 18px; height: 18px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }

/* Action menu: RIGHT floating menu. Things you do to the selection (verbs). Compact, raised, shortcut keycaps. */
.tk-action-menu { width: 232px; background: var(--surface-raised); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-popover); padding: var(--space-1); }
.tk-action-menu__title { font: 500 12px/16px var(--font-sans); color: var(--text-muted); padding: var(--space-2) var(--space-3) var(--space-1); }
.tk-action-item { display: flex; align-items: center; gap: var(--space-2); height: 32px; padding: 0 var(--space-2) 0 var(--space-3);
  border-radius: var(--radius-sm); font: 500 14px/20px var(--font-sans); color: var(--text-primary); cursor: pointer; }
.tk-action-item:hover { background: var(--surface-hover); }
.tk-action-item .tk-kbd { margin-left: auto; }
.tk-action-item__check { width: 18px; color: var(--accent-strong); }
.tk-action-item--danger { color: var(--danger-fg); }
.tk-action-item--danger:hover { background: var(--danger-subtle); }
.tk-action-sep { height: 1px; background: var(--border-subtle); margin: var(--space-1) var(--space-2); }

/* Right rail: icon strip on the right edge. Hover shows a Tooltip, then a Peek. */
.tk-right-rail { display: flex; flex-direction: column; align-items: center; gap: var(--space-2); padding: var(--space-2) 0;
  width: var(--size-rail); background: var(--surface-chrome); border-left: 1px solid var(--border-subtle); }
.tk-rail-btn { position: relative; width: 36px; height: 36px; display: grid; place-items: center; border-radius: var(--radius-md); color: var(--text-secondary); cursor: pointer; }
.tk-rail-btn:hover { background: var(--surface-hover); color: var(--text-primary); }
.tk-rail-btn svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.tk-rail-btn__dot { position: absolute; top: 6px; right: 6px; width: 7px; height: 7px; border-radius: var(--radius-full); background: var(--accent-strong); box-shadow: 0 0 0 2px var(--surface-chrome); }
.tk-tooltip { position: absolute; white-space: nowrap; background: var(--text-primary); color: var(--surface-base); font: 500 12px/16px var(--font-sans);
  padding: 4px 8px; border-radius: var(--radius-sm); pointer-events: none; }
.tk-tooltip .tk-kbd { margin-left: 6px; height: 16px; min-width: 16px; background: transparent; color: inherit; border-color: currentColor; box-shadow: none; opacity: .8; }
.tk-peek { width: 260px; background: var(--surface-raised); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-popover); padding: var(--space-4); display: grid; gap: var(--space-3); }
.tk-peek__head { display: flex; align-items: center; justify-content: space-between; font: 600 15px/22px var(--font-sans); }
.tk-peek__stat { display: flex; justify-content: space-between; font: 400 14px/20px var(--font-sans); color: var(--text-secondary); }
.tk-peek__stat b { font: 400 13px/18px var(--font-mono); color: var(--text-primary); }
.tk-peek__foot { font: 500 12px/16px var(--font-sans); color: var(--text-muted); border-top: 1px solid var(--border-subtle); padding-top: var(--space-2); }

/* Title bar hover targets and the Switcher */
.tk-bar-item { display: inline-flex; align-items: center; gap: var(--space-2); height: 32px; padding: 0 var(--space-2); border-radius: var(--radius-md);
  font: 500 14px/20px var(--font-sans); color: var(--text-secondary); cursor: pointer; }
.tk-bar-item:hover { background: var(--surface-hover); color: var(--text-primary); box-shadow: inset 0 -2px 0 var(--border-strong); }
.tk-bar-item svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.5; }
.tk-switcher { width: 300px; background: var(--surface-raised); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-popover); padding: var(--space-2); display: grid; gap: 2px; }
.tk-switcher .tk-input { height: 32px; margin-bottom: var(--space-1); }

/* Notice tray: rolls up from the Status bar */
.tk-notice-tray { background: var(--surface-raised); border-top: 1px solid var(--border-subtle); border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.12); display: flex; flex-direction: column; max-height: 360px; }
.tk-notice-tray__handle { width: 36px; height: 4px; border-radius: var(--radius-full); background: var(--border-strong); margin: var(--space-2) auto 0; }
.tk-notice-tray__head { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--border-subtle); }
.tk-notice-tray__head .heading { margin-right: auto; }
.tk-notice-tray__body { overflow: auto; padding: var(--space-2) var(--space-2) var(--space-3); }
.tk-notice-tray__group { font: 500 12px/16px var(--font-sans); color: var(--text-muted); padding: var(--space-2) var(--space-3) var(--space-1); }
.tk-notice-row { position: relative; display: grid; grid-template-columns: 20px minmax(0,1fr) auto; gap: var(--space-3); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); }
.tk-notice-row:hover { background: var(--surface-hover); }
.tk-notice-row__title { font: 600 14px/20px var(--font-sans); }
.tk-notice-row__msg { font: 400 14px/20px var(--font-sans); color: var(--text-secondary); }
.tk-notice-row__time { font: 400 12px/16px var(--font-mono); color: var(--text-muted); white-space: nowrap; }
.tk-notice-row.is-unread::after { content: ""; position: absolute; left: 2px; top: 16px; width: 6px; height: 6px; border-radius: var(--radius-full); background: var(--accent-strong); }
.tk-notice-row .tk-notice-icon { margin-top: 0; }

@media (prefers-reduced-motion: no-preference) {
  .tk-anim-pop { animation: tk-pop 180ms ease-out; }
  .tk-anim-rise { animation: tk-rise 220ms ease-out; }
  @keyframes tk-pop { from { opacity: 0; transform: translateY(-4px) scale(.98); } to { opacity: 1; transform: none; } }
  @keyframes tk-rise { from { transform: translateY(100%); } to { transform: none; } }
}

/* ---------- Night (dark-first) ---------- */
/* Edge light on near surfaces, ember glow on focus and hover */
.tk-action-menu, .tk-peek, .tk-switcher, .tk-toast, .tk-nav-menu { box-shadow: var(--shadow-popover), var(--edge-light); }
.tk-notice-tray { box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.35), var(--edge-light); }
.tk-button--primary:hover { box-shadow: inset 0 -2px 0 var(--accent-edge), var(--glow-ember); }
.tk-input:focus-visible, .tk-input:focus { outline: none; border-color: var(--accent-strong); box-shadow: var(--glow-ember); }
.tk-status--success::before { box-shadow: var(--glow-signal); }
.tk-rail-btn__dot { box-shadow: 0 0 0 2px var(--surface-chrome), var(--glow-ember); }
.tk-glow { box-shadow: var(--glow-ember); }
.tk-edge { box-shadow: var(--edge-light); }
.tk-bar-item { white-space: nowrap; }

~~~~

## APPENDIX C: tokens.json (structured tokens with usage text, Night)
### File: `night/project/tokens.json`
~~~~json
{
  "name": "Toolkit Night",
  "version": 1,
  "color": {
    "themes": [
      {
        "id": "dark",
        "name": "Night"
      },
      {
        "id": "light",
        "name": "Day"
      }
    ],
    "tokens": [
      {
        "name": "surface-base",
        "value": {
          "light": "#f6f1ea",
          "dark": "#1f1b19"
        },
        "usage": "Cream / espresso. The Canvas: behind documents, lists and editors. Default page background."
      },
      {
        "name": "surface-chrome",
        "value": {
          "light": "#eee7dd",
          "dark": "#181513"
        },
        "usage": "App Chrome: Title bar, Toolbar, Side rail, Tool window headers, Status bar."
      },
      {
        "name": "surface-sunken",
        "value": {
          "light": "#e5dccf",
          "dark": "#120f0e"
        },
        "usage": "Wells: code blocks, gutters, the empty area of the Side rail."
      },
      {
        "name": "surface-raised",
        "value": {
          "light": "#fcfaf6",
          "dark": "#29231f"
        },
        "usage": "Floating layers: Popovers, Menus, Dialogs, Toasts. Always with shadow-popover."
      },
      {
        "name": "surface-hover",
        "value": {
          "light": "#e9e1d5",
          "dark": "#2f2824"
        },
        "usage": "Hover fill for rows, Tabs, Icon buttons and Ghost buttons."
      },
      {
        "name": "border-subtle",
        "value": {
          "light": "#d9cfc1",
          "dark": "#352e2a"
        },
        "usage": "Hairline dividers between Panels, rows and Chrome regions. Decorative only."
      },
      {
        "name": "border-strong",
        "value": {
          "light": "#827365",
          "dark": "#857769"
        },
        "usage": "Edges of controls that must be seen: Inputs, Checkboxes, Secondary buttons. 3:1 on every surface."
      },
      {
        "name": "text-primary",
        "value": {
          "light": "#4a3e35",
          "dark": "#ede3d9"
        },
        "usage": "Titles, body copy and values on every surface-* token."
      },
      {
        "name": "text-secondary",
        "value": {
          "light": "#5c4f44",
          "dark": "#d2c5b8"
        },
        "usage": "Supporting copy, inactive Tabs, table headers on every surface-* token."
      },
      {
        "name": "text-muted",
        "value": {
          "light": "#665848",
          "dark": "#b8aa9c"
        },
        "usage": "Hints, timestamps, placeholders and Status bar items on every surface-* token."
      },
      {
        "name": "text-disabled",
        "value": {
          "light": "#a3968a",
          "dark": "#6e6259"
        },
        "usage": "Disabled labels only (exempt from contrast). Never for information."
      },
      {
        "name": "accent",
        "value": {
          "light": "#f28a4a",
          "dark": "#fa9d5f"
        },
        "usage": "Toolkit peach: Primary button fill, progress fills, the app's one loud colour. Text on it uses on-accent."
      },
      {
        "name": "accent-hover",
        "value": {
          "light": "#f59c63",
          "dark": "#fcb17f"
        },
        "usage": "Hover fill for anything filled with accent (lighter: the key lifts)."
      },
      {
        "name": "accent-edge",
        "value": {
          "light": "#b9500e",
          "dark": "#b85c22"
        },
        "usage": "The keycap edge: 2px ledge under Primary buttons and the app mark. Removed when pressed."
      },
      {
        "name": "on-accent",
        "value": {
          "light": "#2a1b12",
          "dark": "#1a120d"
        },
        "usage": "Espresso text and icons on accent and accent-hover."
      },
      {
        "name": "accent-strong",
        "value": {
          "light": "#b9500e",
          "dark": "#fa9d5f"
        },
        "usage": "Thin accent marks on surfaces: active Tab underline, selected-row marker, Side rail marker, checkbox ticks. 3:1 on every surface."
      },
      {
        "name": "accent-text",
        "value": {
          "light": "#9c440c",
          "dark": "#fa9d5f"
        },
        "usage": "Links and accent text on every surface-* token."
      },
      {
        "name": "accent-subtle",
        "value": {
          "light": "#f9dcc6",
          "dark": "#40291b"
        },
        "usage": "Selected rows and items, current Tab fill. Text on it stays text-primary."
      },
      {
        "name": "focus-ring",
        "value": {
          "light": "{accent-strong}",
          "dark": "{accent-strong}"
        },
        "usage": "2px solid focus outline, 2px offset, on every focusable element. 3:1 on every surface."
      },
      {
        "name": "success-fg",
        "value": {
          "light": "#246518",
          "dark": "#a6e3a1"
        },
        "usage": "Success (GitHub-style): passing, online, saved. Text and icons on surface-* and success-subtle."
      },
      {
        "name": "success-subtle",
        "value": {
          "light": "#d9ebcf",
          "dark": "#21301f"
        },
        "usage": "Success Status badge and Banner fill."
      },
      {
        "name": "attention-fg",
        "value": {
          "light": "#6e5200",
          "dark": "#f9e2af"
        },
        "usage": "Attention: pending, review, warning. Yellow, never peach. Text on surface-* and attention-subtle."
      },
      {
        "name": "attention-subtle",
        "value": {
          "light": "#f1e6bd",
          "dark": "#363019"
        },
        "usage": "Attention Status badge and Banner fill."
      },
      {
        "name": "danger-fg",
        "value": {
          "light": "#b80d32",
          "dark": "#f38ba8"
        },
        "usage": "Danger: failed, error, destructive. Text, icons and the Danger button outline on surface-* and danger-subtle."
      },
      {
        "name": "danger-subtle",
        "value": {
          "light": "#f6d6d9",
          "dark": "#3d2328"
        },
        "usage": "Danger Status badge and Banner fill; hover of destructive Menu items."
      },
      {
        "name": "danger",
        "value": {
          "light": "#c40e35",
          "dark": "#f38ba8"
        },
        "usage": "Solid fill of the confirming Danger button inside a Dialog only."
      },
      {
        "name": "on-danger",
        "value": {
          "light": "#ffffff",
          "dark": "#120f0e"
        },
        "usage": "Text on danger fills."
      },
      {
        "name": "done-fg",
        "value": {
          "light": "#7429d6",
          "dark": "#cba6f7"
        },
        "usage": "Done: merged, archived, closed. Text and icons on surface-* and done-subtle."
      },
      {
        "name": "done-subtle",
        "value": {
          "light": "#e9dcf7",
          "dark": "#30263d"
        },
        "usage": "Done Status badge fill."
      },
      {
        "name": "neutral-subtle",
        "value": {
          "light": "#e5dccf",
          "dark": "#2f2824"
        },
        "usage": "Neutral Status badge fill (draft, idle). Text uses text-secondary."
      },
      {
        "name": "signature-mauve",
        "value": {
          "light": "#8839ef",
          "dark": "#cba6f7"
        },
        "usage": "App Signature option: the app mark and Title bar dot only. Never status or actions."
      },
      {
        "name": "signature-teal",
        "value": {
          "light": "#127c82",
          "dark": "#94e2d5"
        },
        "usage": "App Signature option: mark and Title bar dot only."
      },
      {
        "name": "signature-pink",
        "value": {
          "light": "#b6458f",
          "dark": "#f5c2e7"
        },
        "usage": "App Signature option: mark and Title bar dot only."
      },
      {
        "name": "signature-blue",
        "value": {
          "light": "#1e66f5",
          "dark": "#89b4fa"
        },
        "usage": "App Signature option: mark and Title bar dot only."
      }
    ]
  },
  "type": {
    "fonts": [],
    "families": {
      "sans": "\"IBM Plex Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      "mono": "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, monospace"
    },
    "groups": [
      {
        "name": "Titles",
        "family": "sans",
        "styles": [
          {
            "name": "title-lg",
            "fontSize": "28px",
            "lineHeight": "36px",
            "fontWeight": 600,
            "letterSpacing": "-0.01em",
            "sample": "Project overview",
            "usage": "Page title. One per view, top of the Canvas."
          },
          {
            "name": "title",
            "fontSize": "20px",
            "lineHeight": "28px",
            "fontWeight": 600,
            "sample": "Recent builds",
            "usage": "Section and Dialog titles."
          },
          {
            "name": "heading",
            "fontSize": "15px",
            "lineHeight": "22px",
            "fontWeight": 600,
            "sample": "Settings",
            "usage": "Panel and Tool window headers, card titles."
          }
        ]
      },
      {
        "name": "Reading",
        "family": "sans",
        "styles": [
          {
            "name": "prose",
            "fontSize": "17px",
            "lineHeight": "28px",
            "fontWeight": 400,
            "sample": "Toolkit apps start quiet and get out of your way.",
            "usage": "Storytelling: onboarding, release notes, long explanations. Max line length 70ch."
          },
          {
            "name": "body",
            "fontSize": "15px",
            "lineHeight": "24px",
            "fontWeight": 400,
            "sample": "Changes are saved as you work.",
            "usage": "Explained text: descriptions, help text, empty states."
          }
        ]
      },
      {
        "name": "Interface",
        "family": "sans",
        "styles": [
          {
            "name": "control",
            "fontSize": "14px",
            "lineHeight": "20px",
            "fontWeight": 500,
            "sample": "Save changes",
            "usage": "Buttons, Menu items, Tabs, list rows, Input values."
          },
          {
            "name": "notice",
            "fontSize": "14px",
            "lineHeight": "20px",
            "fontWeight": 400,
            "sample": "Build finished in 42s.",
            "usage": "Notifications: Toast and Banner messages. The notice title uses heading."
          },
          {
            "name": "label",
            "fontSize": "13px",
            "lineHeight": "18px",
            "fontWeight": 500,
            "sample": "Branch",
            "usage": "Form field labels and Status badges."
          },
          {
            "name": "caption",
            "fontSize": "12px",
            "lineHeight": "16px",
            "fontWeight": 500,
            "letterSpacing": "0.02em",
            "sample": "Updated 2 min ago",
            "usage": "Status bar items, timestamps, Side rail group labels."
          }
        ]
      },
      {
        "name": "Code",
        "family": "mono",
        "styles": [
          {
            "name": "code",
            "fontSize": "14px",
            "lineHeight": "22px",
            "fontWeight": 400,
            "sample": "git push origin main",
            "usage": "Code examples and commands, in a code block on surface-sunken."
          },
          {
            "name": "code-sm",
            "fontSize": "13px",
            "lineHeight": "18px",
            "fontWeight": 400,
            "sample": "a1b2c3d  v2.4.0  12.8 ms",
            "usage": "Inline code, IDs, hashes, versions and number columns."
          }
        ]
      }
    ]
  },
  "spacing": {
    "tokens": [
      {
        "name": "space-1",
        "value": "4px",
        "usage": "Icon-to-label gap; padding inside Status badges."
      },
      {
        "name": "space-2",
        "value": "8px",
        "usage": "Gap between controls in a Toolbar; horizontal padding of compact controls."
      },
      {
        "name": "space-3",
        "value": "12px",
        "usage": "List row padding; gap between a field label and its Input."
      },
      {
        "name": "space-4",
        "value": "16px",
        "usage": "Horizontal padding of Buttons and Inputs; gap between fields."
      },
      {
        "name": "space-5",
        "value": "20px",
        "usage": "Panel padding on wide screens."
      },
      {
        "name": "space-6",
        "value": "24px",
        "usage": "Canvas padding; gap between sections."
      },
      {
        "name": "space-8",
        "value": "32px",
        "usage": "Gap between major page regions."
      },
      {
        "name": "space-12",
        "value": "48px",
        "usage": "Empty-state and storytelling section padding."
      }
    ]
  },
  "radius": {
    "tokens": [
      {
        "name": "radius-sm",
        "value": "4px",
        "usage": "Status badges, Checkboxes, Tab hover fills, code chips."
      },
      {
        "name": "radius-md",
        "value": "6px",
        "usage": "Buttons, Inputs, Icon buttons, Menu items."
      },
      {
        "name": "radius-lg",
        "value": "10px",
        "usage": "Panels, Popovers, Dialogs, the app mark."
      },
      {
        "name": "radius-full",
        "value": "999px",
        "usage": "Avatars, Signature dots and counters only."
      }
    ]
  },
  "size": {
    "tokens": [
      {
        "name": "size-control-sm",
        "value": "28px",
        "usage": "Compact controls: dense tables and secondary Toolbar actions only."
      },
      {
        "name": "size-control",
        "value": "36px",
        "usage": "Default height of Buttons, Inputs, Tabs and Icon buttons."
      },
      {
        "name": "size-control-lg",
        "value": "44px",
        "usage": "Touch layouts (default under 640px) and the main action of a Dialog."
      },
      {
        "name": "size-titlebar",
        "value": "48px",
        "usage": "Height of the Title bar."
      },
      {
        "name": "size-toolbar",
        "value": "52px",
        "usage": "Height of a Toolbar."
      },
      {
        "name": "size-statusbar",
        "value": "28px",
        "usage": "Height of the Status bar."
      },
      {
        "name": "size-rail",
        "value": "56px",
        "usage": "Width of the collapsed Side rail (icon strip)."
      },
      {
        "name": "size-sidebar",
        "value": "280px",
        "usage": "Default width of an open Tool window or Sidebar."
      }
    ]
  },
  "shadow": {
    "tokens": [
      {
        "name": "edge-light",
        "value": {
          "light": "inset 0 1px 0 rgba(255, 255, 255, 0.7)",
          "dark": "inset 0 1px 0 rgba(255, 240, 225, 0.07)"
        },
        "usage": "Edge light: a 1px highlight on the top edge of every Lift and Float surface. It's how Night shows a surface is nearer."
      },
      {
        "name": "glow-ember",
        "value": {
          "light": "0 0 0 1px rgba(185, 80, 14, 0.5)",
          "dark": "0 0 0 1px rgba(250, 157, 95, 0.55), 0 0 18px rgba(250, 157, 95, 0.35)"
        },
        "usage": "Ember glow: the halo on a focused Input, a hovered Primary button and the live Peek. Max one glowing element per view."
      },
      {
        "name": "glow-signal",
        "value": {
          "light": "0 0 0 1px rgba(36, 101, 24, 0.4)",
          "dark": "0 0 12px rgba(166, 227, 161, 0.35)"
        },
        "usage": "Signal glow: a soft halo behind a live Success dot or the unread dot. Status only."
      },
      {
        "name": "shadow-popover",
        "value": {
          "light": "0 4px 16px rgba(74, 62, 53, 0.16), 0 0 0 1px rgba(74, 62, 53, 0.08)",
          "dark": "0 6px 20px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(237, 227, 217, 0.08)"
        },
        "usage": "surface-raised layers only: Popovers, Menus, Dialogs, Toasts. Panels never cast shadows."
      }
    ]
  }
}
~~~~

## APPENDIX D: canvas.json (Landscape layout) and Canvas board CSS
### File: `canvas/project/canvas.json`
~~~~json
{
 "v": 3,
 "createdOnFiles": {
  "v": 1,
  "at": "2026-12-11T21:06:57Z"
 },
 "title": "Toolkit Canvas",
 "launch": {
  "view": "canvas"
 },
 "pages": [],
 "boards": {
  "Main.dc.html": {
   "x": 0,
   "y": 300,
   "w": 1200,
   "h": 1120,
   "title": "Language \u00b7 Colour"
  },
  "Type.dc.html": {
   "x": 1280,
   "y": 300,
   "w": 1200,
   "h": 880,
   "title": "Language \u00b7 Type"
  },
  "Keys.dc.html": {
   "x": 2560,
   "y": 300,
   "w": 1200,
   "h": 1000,
   "title": "Language \u00b7 Keys and signals"
  },
  "Themes.dc.html": {
   "x": 3840,
   "y": 300,
   "w": 1200,
   "h": 640,
   "title": "Language \u00b7 Themes"
  },
  "VocabNightTerms.dc.html": {
   "x": 0,
   "y": 1960,
   "w": 1944,
   "h": 1056,
   "title": "Vocabulary \u00b7 Night terms"
  },
  "VocabAppRegions.dc.html": {
   "x": 2024,
   "y": 1960,
   "w": 1944,
   "h": 1096,
   "title": "Vocabulary \u00b7 App regions"
  },
  "VocabLayers.dc.html": {
   "x": 4048,
   "y": 1960,
   "w": 1944,
   "h": 1376,
   "title": "Vocabulary \u00b7 Layers and feedback"
  },
  "Phone1Builds.dc.html": {
   "x": 0,
   "y": 3876,
   "w": 1206,
   "h": 1036,
   "title": "Phone \u00b7 Builds list"
  },
  "Phone2Detail.dc.html": {
   "x": 1286,
   "y": 3876,
   "w": 1206,
   "h": 1036,
   "title": "Phone \u00b7 Build detail with Action sheet"
  },
  "Phone3Notices.dc.html": {
   "x": 2572,
   "y": 3876,
   "w": 1206,
   "h": 1036,
   "title": "Phone \u00b7 Notice tray"
  },
  "Desk1080Workspace.dc.html": {
   "x": 0,
   "y": 5452,
   "w": 2858,
   "h": 1300,
   "title": "1080p \u00b7 Workspace"
  },
  "Desk1080Layers.dc.html": {
   "x": 2938,
   "y": 5452,
   "w": 2858,
   "h": 1300,
   "title": "1080p \u00b7 Floating layers"
  },
  "Ultrawide.dc.html": {
   "x": 0,
   "y": 7292,
   "w": 4664,
   "h": 1728,
   "title": "Ultrawide \u00b7 Pipeline"
  },
  "UHD4KOverview.dc.html": {
   "x": 0,
   "y": 9560,
   "w": 5472,
   "h": 2544,
   "title": "4K \u00b7 Overview"
  },
  "UHD4KSplit.dc.html": {
   "x": 5552,
   "y": 9560,
   "w": 5472,
   "h": 2544,
   "title": "4K \u00b7 Split canvas"
  }
 },
 "order": [
  "Main.dc.html",
  "Type.dc.html",
  "Keys.dc.html",
  "Themes.dc.html",
  "VocabNightTerms.dc.html",
  "VocabAppRegions.dc.html",
  "VocabLayers.dc.html",
  "Phone1Builds.dc.html",
  "Phone2Detail.dc.html",
  "Phone3Notices.dc.html",
  "Desk1080Workspace.dc.html",
  "Desk1080Layers.dc.html",
  "Ultrawide.dc.html",
  "UHD4KOverview.dc.html",
  "UHD4KSplit.dc.html"
 ],
 "notes": {
  "t_Language": {
   "x": 0,
   "y": 0,
   "text": "Language",
   "kind": "title1",
   "maxW": 5040
  },
  "t_Vocabulary": {
   "x": 0,
   "y": 1660,
   "text": "Vocabulary",
   "kind": "title1",
   "maxW": 5992
  },
  "t_Phone390844": {
   "x": 0,
   "y": 3576,
   "text": "Phone \u00b7 390 \u00d7 844",
   "kind": "title1",
   "maxW": 3778
  },
  "t_1080p19201080": {
   "x": 0,
   "y": 5152,
   "text": "1080p \u00b7 1920 \u00d7 1080",
   "kind": "title1",
   "maxW": 5796
  },
  "t_4K38402160": {
   "x": 0,
   "y": 9260,
   "text": "4K \u00b7 3840 \u00d7 2160",
   "kind": "title1",
   "maxW": 11024
  },
  "howto": {
   "x": -880,
   "y": 300,
   "w": 760,
   "fill": "orange",
   "size": "m",
   "text": "How to read this canvas: drag to pan, pinch or scroll to zoom. Rows go Language, Vocabulary, then Screens at phone, 1080p, ultrawide and 4K. On every screen, numbered pins match the cards beside it. Each card names the Vocabulary term, its layer, and its tokens."
  }
 },
 "designSystems": [
  {
   "title": "Toolkit Night",
   "namespace": "toolkit-night",
   "artifact": "https://claude.ai/artifact/7rkSKcrzFJGNXWP44jvJxH",
   "version": "1797021973-aa74",
   "copiedAt": "2026-12-11T21:06:57Z"
  }
 ]
}
~~~~

### Canvas board CSS (`CSS` string from lib.py: pins, leader lines, callout cards, swatches)
~~~~css
body{margin:0}
.sheet{position:relative;background:var(--surface-sunken);color:var(--text-primary);font-family:var(--font-sans);overflow:hidden;box-sizing:border-box}
.sheet *,.tk-root *{box-sizing:border-box}
.ico{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none}
.kick{font:500 12px/16px var(--font-mono);color:var(--accent-text);letter-spacing:.06em;text-transform:uppercase}
.ttl{font:600 28px/36px var(--font-sans);letter-spacing:-.01em;margin:0}
.sub{font:400 15px/24px var(--font-sans);color:var(--text-secondary);margin:0}
.mono{font-family:var(--font-mono)}.muted{color:var(--text-muted)}.soft{color:var(--text-secondary)}
.pin{position:absolute;width:calc(28px*var(--z));height:calc(28px*var(--z));border-radius:999px;background:var(--accent);color:var(--on-accent);font:600 calc(13px*var(--z))/1 var(--font-mono);display:grid;place-items:center;padding-bottom:2px;box-shadow:inset 0 -2px 0 var(--accent-edge),var(--glow-ember)}
.ln{position:absolute;background:var(--accent);opacity:.5}
.co{position:absolute;display:grid;grid-template-columns:calc(28px*var(--z)) 1fr;column-gap:calc(12px*var(--z));row-gap:calc(3px*var(--z));align-content:start;padding:calc(14px*var(--z)) calc(16px*var(--z));background:var(--surface-raised);border:1px solid var(--border-subtle);border-radius:calc(10px*var(--z));box-shadow:var(--shadow-popover),var(--edge-light);overflow:hidden}
.co .pin{position:static;grid-row:1 / span 3;align-self:start}
.co-top{grid-column:2;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.co-term{font:600 calc(15px*var(--z))/calc(22px*var(--z)) var(--font-sans);color:var(--text-primary)}
.co-layer{font:500 calc(11px*var(--z))/calc(16px*var(--z)) var(--font-mono);color:var(--accent-text);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.co-why{grid-column:2;font:400 calc(14px*var(--z))/calc(20px*var(--z)) var(--font-sans);color:var(--text-secondary)}
.co-tok{grid-column:2;font:400 calc(12px*var(--z))/calc(16px*var(--z)) var(--font-mono);color:var(--text-muted)}
.hdr{position:absolute}
.tk-table{width:100%;border-collapse:separate;border-spacing:0;overflow:clip;border:1px solid var(--border-subtle);border-radius:10px;background:var(--surface-base)}
.tk-table th,.tk-table td{height:44px;padding:0 16px;text-align:left;font:400 14px/20px var(--font-sans);color:var(--text-secondary);border-bottom:1px solid var(--border-subtle);white-space:nowrap}
.tk-table thead th{height:36px;font:500 12px/16px var(--font-sans);letter-spacing:.02em;color:var(--text-muted);background:var(--surface-chrome)}
.tk-table tbody th{font:500 13px/18px var(--font-mono);color:var(--text-primary)}
.tk-table td.m{font:400 13px/18px var(--font-mono)}
.tk-table tbody tr:last-child th,.tk-table tbody tr:last-child td{border-bottom:0}
.tk-table .sel{background:var(--accent-subtle)}
.col{display:grid;gap:10px;width:100%}.rowf{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.vc{background:var(--surface-base);border:1px solid var(--border-subtle);border-radius:12px;padding:20px 20px 16px;display:flex;flex-direction:column;gap:6px;min-width:0}
.vc .num{font:500 12px/16px var(--font-mono);color:var(--accent-text)}
.vc .t{font:600 20px/28px var(--font-sans);margin:0}
.vc .d{font:400 15px/22px var(--font-sans);color:var(--text-secondary);margin:0 0 8px}
.vc .stage{background:var(--surface-sunken);border:1px solid var(--border-subtle);border-radius:10px;padding:20px;min-height:170px;display:flex;align-items:center;justify-content:center;flex:1}
.vc .stage>*{max-width:100%}
.vc .tokl{font:400 12px/16px var(--font-mono);color:var(--text-muted);margin-top:8px}
.vc .tokl b{font-weight:500;color:var(--text-secondary)}
.sw{border-radius:10px;border:1px solid var(--border-subtle);padding:14px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;height:150px}
.sw .n{font:600 15px/22px var(--font-sans)}.sw .k{font:400 12px/16px var(--font-mono)}.sw .u{font:400 12px/16px var(--font-sans);opacity:.85}
.sec{font:500 12px/16px var(--font-mono);color:var(--text-muted);letter-spacing:.06em;text-transform:uppercase;margin:0 0 10px}
.cvh{display:flex;align-items:center;gap:12px}
.grid{display:grid;gap:16px}
.mrow{display:flex;align-items:center;gap:12px;min-height:72px;padding:12px 16px;border-bottom:1px solid var(--border-subtle)}
.insp{background:var(--surface-base);border-left:1px solid var(--border-subtle);padding:16px;overflow:hidden;display:flex;flex-direction:column;gap:12px}
.kv{display:flex;justify-content:space-between;gap:12px;font:400 14px/20px var(--font-sans);color:var(--text-secondary)}.kv b{font:400 13px/18px var(--font-mono);color:var(--text-primary)}

~~~~

## APPENDIX E: generator sources (Python). Port logic, or run to regenerate boards
Order: lib.py (icons `P`, board CSS, measure), lang.py (Language boards), screens.py (shell builders), sheets.py (pins, leader lines, cards, overlays), phones.py, desks.py, build.py, then vocabpages.py (23 vocabulary items), live.py (interactive Live shell), tokens.py (token generation and contrast check).

### File: `canvas/lib.py`
~~~~python
import os,re,json,html as _h
from playwright.sync_api import sync_playwright
ROOT='/home/claude/canvas'; OUT=ROOT+'/project'
NIGHT='/home/claude/night/project'
TOK=open(NIGHT+'/tokens.css').read(); BUN=open(NIGHT+'/components/bundle.css').read()
BUN_NOIMP=re.sub(r'@import.*\n','',BUN)

def parse_tokens(css):
    d={}
    for blk,name in [(css.split('[data-theme="light"]')[0],'dark'),(css.split('[data-theme="light"]')[1],'light')]:
        d[name]=dict(re.findall(r'--([a-z0-9-]+):\s*([^;]+);',blk))
    return d
T=parse_tokens(TOK)

# ---------------- icons
P={
'builds':'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
'search':'<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
'settings':'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
'bell':'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
'info':'<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.01"/>',
'chat':'<path d="M5 6h14v9h-8l-4 3v-3H5z"/>',
'bars':'<path d="M6 19v-8M12 19V5M18 19v-6"/>',
'branch':'<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="9" r="2"/><path d="M7 8v8M17 11c0 3-4 4-10 5"/>',
'chevd':'<path d="m6 9 6 6 6-6"/>',
'chevl':'<path d="m15 6-6 6 6 6"/>',
'plus':'<path d="M12 5v14M5 12h14"/>',
'filter':'<path d="M4 6h16M7 12h10M10 18h4"/>',
'play':'<path d="M8 5v14l11-7z"/>',
'ok':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
'warn':'<path d="M12 4 3 19h18z"/><path d="M12 10v4M12 17v.01"/>',
'bad':'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
'more':'<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
'copy':'<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
'pencil':'<path d="M5 19l1-4 9-9 3 3-9 9z"/>',
'trash':'<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>',
'rerun':'<path d="M5 12a7 7 0 1 1 2 5"/><path d="M5 18v-5h5"/>',
'user':'<circle cx="12" cy="9" r="3.5"/><path d="M5 19c1-4 13-4 14 0"/>',
'x':'<path d="m6 6 12 12M18 6 6 18"/>',
}
def ic(n,s=20,cls='ico',style=''):
    return f'<svg class="{cls}" viewBox="0 0 24 24" width="{s}" height="{s}" aria-hidden="true" style="{style}">{P[n]}</svg>'

# ---------------- shared CSS for every board
CSS='''body{margin:0}
.sheet{position:relative;background:var(--surface-sunken);color:var(--text-primary);font-family:var(--font-sans);overflow:hidden;box-sizing:border-box}
.sheet *,.tk-root *{box-sizing:border-box}
.ico{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none}
.kick{font:500 12px/16px var(--font-mono);color:var(--accent-text);letter-spacing:.06em;text-transform:uppercase}
.ttl{font:600 28px/36px var(--font-sans);letter-spacing:-.01em;margin:0}
.sub{font:400 15px/24px var(--font-sans);color:var(--text-secondary);margin:0}
.mono{font-family:var(--font-mono)}.muted{color:var(--text-muted)}.soft{color:var(--text-secondary)}
.pin{position:absolute;width:calc(28px*var(--z));height:calc(28px*var(--z));border-radius:999px;background:var(--accent);color:var(--on-accent);font:600 calc(13px*var(--z))/1 var(--font-mono);display:grid;place-items:center;padding-bottom:2px;box-shadow:inset 0 -2px 0 var(--accent-edge),var(--glow-ember)}
.ln{position:absolute;background:var(--accent);opacity:.5}
.co{position:absolute;display:grid;grid-template-columns:calc(28px*var(--z)) 1fr;column-gap:calc(12px*var(--z));row-gap:calc(3px*var(--z));align-content:start;padding:calc(14px*var(--z)) calc(16px*var(--z));background:var(--surface-raised);border:1px solid var(--border-subtle);border-radius:calc(10px*var(--z));box-shadow:var(--shadow-popover),var(--edge-light);overflow:hidden}
.co .pin{position:static;grid-row:1 / span 3;align-self:start}
.co-top{grid-column:2;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.co-term{font:600 calc(15px*var(--z))/calc(22px*var(--z)) var(--font-sans);color:var(--text-primary)}
.co-layer{font:500 calc(11px*var(--z))/calc(16px*var(--z)) var(--font-mono);color:var(--accent-text);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.co-why{grid-column:2;font:400 calc(14px*var(--z))/calc(20px*var(--z)) var(--font-sans);color:var(--text-secondary)}
.co-tok{grid-column:2;font:400 calc(12px*var(--z))/calc(16px*var(--z)) var(--font-mono);color:var(--text-muted)}
.hdr{position:absolute}
.tk-table{width:100%;border-collapse:separate;border-spacing:0;overflow:clip;border:1px solid var(--border-subtle);border-radius:10px;background:var(--surface-base)}
.tk-table th,.tk-table td{height:44px;padding:0 16px;text-align:left;font:400 14px/20px var(--font-sans);color:var(--text-secondary);border-bottom:1px solid var(--border-subtle);white-space:nowrap}
.tk-table thead th{height:36px;font:500 12px/16px var(--font-sans);letter-spacing:.02em;color:var(--text-muted);background:var(--surface-chrome)}
.tk-table tbody th{font:500 13px/18px var(--font-mono);color:var(--text-primary)}
.tk-table td.m{font:400 13px/18px var(--font-mono)}
.tk-table tbody tr:last-child th,.tk-table tbody tr:last-child td{border-bottom:0}
.tk-table .sel{background:var(--accent-subtle)}
.col{display:grid;gap:10px;width:100%}.rowf{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.vc{background:var(--surface-base);border:1px solid var(--border-subtle);border-radius:12px;padding:20px 20px 16px;display:flex;flex-direction:column;gap:6px;min-width:0}
.vc .num{font:500 12px/16px var(--font-mono);color:var(--accent-text)}
.vc .t{font:600 20px/28px var(--font-sans);margin:0}
.vc .d{font:400 15px/22px var(--font-sans);color:var(--text-secondary);margin:0 0 8px}
.vc .stage{background:var(--surface-sunken);border:1px solid var(--border-subtle);border-radius:10px;padding:20px;min-height:170px;display:flex;align-items:center;justify-content:center;flex:1}
.vc .stage>*{max-width:100%}
.vc .tokl{font:400 12px/16px var(--font-mono);color:var(--text-muted);margin-top:8px}
.vc .tokl b{font-weight:500;color:var(--text-secondary)}
.sw{border-radius:10px;border:1px solid var(--border-subtle);padding:14px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;height:150px}
.sw .n{font:600 15px/22px var(--font-sans)}.sw .k{font:400 12px/16px var(--font-mono)}.sw .u{font:400 12px/16px var(--font-sans);opacity:.85}
.sec{font:500 12px/16px var(--font-mono);color:var(--text-muted);letter-spacing:.06em;text-transform:uppercase;margin:0 0 10px}
.cvh{display:flex;align-items:center;gap:12px}
.grid{display:grid;gap:16px}
.mrow{display:flex;align-items:center;gap:12px;min-height:72px;padding:12px 16px;border-bottom:1px solid var(--border-subtle)}
.insp{background:var(--surface-base);border-left:1px solid var(--border-subtle);padding:16px;overflow:hidden;display:flex;flex-direction:column;gap:12px}
.kv{display:flex;justify-content:space-between;gap:12px;font:400 14px/20px var(--font-sans);color:var(--text-secondary)}.kv b{font:400 13px/18px var(--font-mono);color:var(--text-primary)}
'''
def strip_a(s): return re.sub(r' data-a="[^"]*"','',s)

def board_html(title,w,h,body):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="ds/toolkit-night/tokens.css">
<link rel="stylesheet" href="ds/toolkit-night/bundle.css">
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap">
<style>
{CSS}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

# ---------------- local render harness (approximates the artboard runtime)
_pw=None;_br=None
def browser():
    global _pw,_br
    if not _br:
        _pw=sync_playwright().start(); _br=_pw.chromium.launch()
    return _br
def harness(body,w,h):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{TOK}\n{BUN_NOIMP}\n{CSS}</style></head><body style="margin:0;background:#000">{body}</body></html>'
def measure(inner,w,h):
    pg=browser().new_page(viewport={'width':w,'height':h})
    pg.set_content(harness(f'<div id="scr" class="tk-root" style="position:relative;width:{w}px;height:{h}px">{inner}</div>',w,h)); pg.wait_for_timeout(250)
    r=pg.evaluate('''()=>{const o={},s=document.getElementById('scr').getBoundingClientRect();document.querySelectorAll('[data-a]').forEach(e=>{const b=e.getBoundingClientRect();o[e.dataset.a]=[b.left-s.left,b.top-s.top,b.width,b.height]});return o}''')
    pg.close(); return r
def shot(html_board,w,h,path):
    body=re.search(r'<x-dc>(.*)</x-dc>',html_board,re.S).group(1)
    body=re.sub(r'<helmet>.*?</helmet>','',body,flags=re.S)
    pg=browser().new_page(viewport={'width':min(w,8000),'height':min(h,8000)})
    pg.set_content(harness(body,w,h)); pg.wait_for_timeout(350); pg.screenshot(path=path); pg.close()

# ---------------- tag-balance check
VOID={'br','hr','img','input','meta','link','source','col','area','base','embed','wbr','path','circle','rect'}
def check(html,name):
    from html.parser import HTMLParser
    st=[];errs=[]
    class Pz(HTMLParser):
        def handle_starttag(s,t,a):
            if t not in VOID: st.append(t)
        def handle_startendtag(s,t,a): pass
        def handle_endtag(s,t):
            if t in VOID: return
            if not st or st[-1]!=t: errs.append(f'{name}: </{t}> vs open {st[-3:]}');
            else: st.pop()
    Pz().feed(html)
    if st: errs.append(f'{name}: unclosed {st[-3:]}')
    if '{{' in re.sub(r"data-props='.*?'",'',html,flags=re.S).replace('</style>','',1) and re.search(r'\{\{[^"]',re.sub(r"data-props='.*?'",'',html,flags=re.S)): errs.append(name+': stray {{')
    return errs

~~~~

### File: `canvas/lang.py`
~~~~python
from lib import *
D=T['dark'];L=T['light']
def head(kick,title,sub,z=1):
    return f'<div class="hdr" style="left:56px;top:48px;right:56px;display:grid;gap:4px"><div class="kick">{kick}</div><h1 class="ttl">{title}</h1><p class="sub">{sub}</p></div>'
def sw(name,tok,use,fg='var(--text-primary)',bg=None,extra=''):
    bgv=bg or f'var(--{tok})'
    return f'<div class="sw" style="background:{bgv};color:{fg};{extra}"><span class="n">{name}</span><span class="k">{tok} · {D.get(tok,"")}</span><span class="u">{use}</span></div>'
def grid(n,items,gap=16): return f'<div class="grid" style="grid-template-columns:repeat({n},minmax(0,1fr));gap:{gap}px">{"".join(items)}</div>'
def sec(t): return f'<p class="sec">{t}</p>'

def palette():
    W,H=1200,1120
    depth=grid(5,[
      sw('Void','surface-sunken','Wells, code, app backdrop'),
      sw('Deck','surface-chrome','Title bar, rails, status bar'),
      sw('Floor','surface-base','Where the work happens'),
      sw('Lift','surface-raised','Small pressable things'),
      sw('Float','surface-raised','Menus that hover',extra='box-shadow:var(--shadow-popover),var(--edge-light)')])
    ember=grid(5,[
      sw('Ember','accent','Primary fill',fg='var(--on-accent)'),
      sw('Ember hover','accent-hover','Hovered primary',fg='var(--on-accent)'),
      sw('Ember edge','accent-edge','Keycap ledge',fg='#fff'),
      sw('Ember wash','accent-subtle','Selected row'),
      sw('Ember text','accent-text','Links, kickers',bg='var(--surface-base)',fg='var(--accent-text)')])
    def sig(name,word,fg,sub):
        return f'<div class="sw" style="background:var(--{sub});color:var(--{fg});justify-content:space-between"><span class="tk-status" style="background:transparent;color:var(--{fg});padding:0;font-size:15px;font-weight:600">{word}</span><span><span class="k" style="display:block">{fg} · {D[fg]}</span><span class="k" style="display:block;opacity:.8">{sub} · {D[sub]}</span></span></div>'
    signal=grid(4,[sig('Go','Passing','success-fg','success-subtle'),sig('Wait','Pending','attention-fg','attention-subtle'),sig('Stop','Failed','danger-fg','danger-subtle'),sig('Done','Merged','done-fg','done-subtle')])
    ink=f'''<div class="grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">
<div><div style="font:600 20px/28px var(--font-sans);color:var(--text-primary)">Bright</div><div class="mono muted" style="font-size:12px">text-primary · {D['text-primary']}</div></div>
<div><div style="font:500 20px/28px var(--font-sans);color:var(--text-secondary)">Soft</div><div class="mono muted" style="font-size:12px">text-secondary · {D['text-secondary']}</div></div>
<div><div style="font:400 20px/28px var(--font-sans);color:var(--text-muted)">Dim</div><div class="mono muted" style="font-size:12px">text-muted · {D['text-muted']}</div></div>
<div><div style="font:400 20px/28px var(--font-sans);color:var(--text-disabled)">Off</div><div class="mono muted" style="font-size:12px">text-disabled · {D['text-disabled']}</div></div></div>'''
    sigs='<div class="rowf" style="gap:28px">'+''.join(f'<span class="rowf" style="gap:8px"><span class="tk-signature-dot" style="width:14px;height:14px;background:var(--signature-{n})"></span><span class="mono soft" style="font-size:13px">signature-{n}</span></span>' for n in ['mauve','teal','pink','blue'])+'</div>'
    body=f'<div class="sheet tk-root" style="width:{W}px;height:{H}px">{head("Language · Colour","Cappuccino, after dark","Nearer is lighter. Peach is the only glow. Status colours always carry a word.")}<div style="position:absolute;left:56px;right:56px;top:168px;display:grid;gap:26px">{sec("Depth · five layers")}{depth}{sec("Ember · the accent")}{ember}{sec("Signal · go, wait, stop, done")}{signal}{sec("Ink · four levels of text")}{ink}{sec("Signatures · one per app")}{sigs}</div></div>'
    return 'Language · Colour',W,H,body

def typeb():
    W,H=1200,880
    rows=[('Title lg','title-lg','Storytelling · page title','28 / 36 · 600','The build is green'),
      ('Title','title','Section title','20 / 28 · 600','Recent builds'),
      ('Heading','heading','Panel and menu heading','15 / 22 · 600','Tests'),
      ('Prose','prose','Storytelling · long reading','17 / 28 · 400','Every push to main runs the full suite, then waits for a review.'),
      ('Body','body','Explained text','15 / 24 · 400','Last build ran two minutes ago.'),
      ('Control','control','Buttons, tabs, rows','14 / 20 · 500','New build'),
      ('Notice','notice','Toast and banner copy','14 / 20 · 400','Deploy to production is waiting for approval.'),
      ('Label','label','Field labels, badges','13 / 18 · 500','Branch name'),
      ('Caption','caption','Group titles, status bar','12 / 16 · 500','TODAY'),
      ('Code','code','Code examples','14 / 22 · 400 · mono','npm run build --prod'),
      ('Code sm','code-sm','Hashes, times, numbers','13 / 18 · 400 · mono','a1b2c3d · 1m 42s')]
    r=''.join(f'<div style="display:grid;grid-template-columns:150px minmax(0,1fr) 230px;gap:20px;align-items:center;min-height:56px;border-bottom:1px solid var(--border-subtle);padding:6px 0"><div><div class="mono" style="font-size:13px;color:var(--accent-text)">{a}</div><div class="mono muted" style="font-size:11px">.{b}</div></div><div class="{b}" style="color:var(--text-primary);white-space:nowrap;overflow:hidden">{s}</div><div><div style="font:500 13px/18px var(--font-sans);color:var(--text-secondary)">{c}</div><div class="mono muted" style="font-size:12px">{d}</div></div></div>' for a,b,c,d,s in rows)
    body=f'<div class="sheet tk-root" style="width:{W}px;height:{H}px">{head("Language · Type","Two fonts, eleven roles","IBM Plex Sans for words. JetBrains Mono for code and numbers. Pick by role, never by size.")}<div style="position:absolute;left:56px;right:56px;top:176px">{r}</div></div>'
    return 'Language · Type',W,H,body

def keys():
    W,H=1200,1000
    btn=lambda c,t,x='':f'<button class="tk-button tk-button--{c}" {x}>{t}</button>'
    buttons=f'<div class="rowf" style="gap:14px">{btn("primary","New build")}{btn("secondary","Export")}{btn("danger","Delete")}{btn("ghost","Cancel")}<button class="tk-button tk-button--ghost tk-button--icon" aria-label="More">{ic("more")}</button>{btn("primary","Disabled","disabled")}</div>'
    sizes=f'<div class="rowf" style="gap:14px"><button class="tk-button tk-button--primary tk-button--sm">Small 28</button><button class="tk-button tk-button--primary">Default 36</button><button class="tk-button tk-button--primary tk-button--lg">Touch 44</button></div>'
    stat='<div class="rowf">'+''.join(f'<span class="tk-status tk-status--{k}">{t}</span>' for k,t in [('success','Passing'),('attention','Pending'),('danger','Failed'),('done','Merged'),('neutral','Draft')])+'</div>'
    kbd='<div class="rowf"><span class="tk-kbd">⌘</span><span class="tk-kbd">K</span><span class="tk-kbd">F2</span><span class="tk-kbd">Esc</span></div>'
    inputs='<div class="rowf" style="gap:16px"><label class="tk-field" style="width:240px"><span>Branch</span><input class="tk-input" value="main"></label><label class="tk-field" style="width:240px"><span>Focused: Ember glow</span><input class="tk-input" value="feature/login" style="border-color:var(--accent-strong);box-shadow:var(--glow-ember)"></label></div>'
    tabs='<div class="tk-tabs" style="width:360px"><span class="tk-tab is-active">Overview</span><span class="tk-tab">Jobs</span><span class="tk-tab">Logs</span></div>'
    banners='<div class="col" style="gap:8px"><div class="tk-banner tk-banner--success"><b>Passing</b> 412 tests ran in 1m 42s.</div><div class="tk-banner tk-banner--attention"><b>Review needed</b> Deploy waits for approval.</div><div class="tk-banner tk-banner--danger"><b>Failed</b> 2 tests broke on step 3.</div></div>'
    toast=f'<div class="tk-toast"><span class="tk-notice-icon" style="color:var(--success-fg)">{ic("ok")}</span><div><div class="tk-toast__title">Deployed v2.4.0</div><div class="tk-toast__msg">Live on all regions.</div></div></div>'
    body=f'''<div class="sheet tk-root" style="width:{W}px;height:{H}px">{head("Language · Keys and signals","Things you press, things that tell you","A 2px ledge means press me. Every status carries a word, never colour alone.")}
<div style="position:absolute;left:56px;right:56px;top:176px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px 48px">
<div style="display:grid;gap:22px;align-content:start">{sec("Buttons · five kinds")}{buttons}{sec("Sizes")}{sizes}{sec("Status badges")}{stat}{sec("Kbd")}{kbd}{sec("Inputs")}{inputs}</div>
<div style="display:grid;gap:22px;align-content:start">{sec("Tabs")}{tabs}{sec("Banners")}{banners}{sec("Toast")}{toast}</div></div></div>'''
    return 'Language · Keys and signals',W,H,body

def day():
    W,H=1200,640
    def mini(theme):
        return f'''<div class="tk-root" data-theme="{theme}" style="border-radius:12px;border:1px solid var(--border-subtle);padding:24px;display:grid;gap:16px"><div class="kick" style="color:var(--accent-text)">{'Night · default' if theme=='dark' else 'Day · same names'}</div><div class="tk-panel" style="display:grid;gap:10px"><div class="heading" style="display:flex;gap:8px;align-items:center">Tests <span class="tk-status tk-status--success">Passing</span></div><div class="code-sm" style="color:var(--text-muted)">412 passed · 0 failed</div></div><div class="rowf"><button class="tk-button tk-button--primary">New build</button><button class="tk-button tk-button--secondary">Export</button><button class="tk-button tk-button--ghost">Cancel</button></div><input class="tk-input" value="feature/login" style="border-color:var(--accent-strong);box-shadow:var(--glow-ember)"><div class="rowf"><span class="tk-status tk-status--attention">Pending</span><span class="tk-status tk-status--danger">Failed</span><span class="tk-status tk-status--done">Merged</span></div></div>'''
    body=f'<div class="sheet tk-root" style="width:{W}px;height:{H}px">{head("Language · Themes","Night first, Day for the daylight","Same names, same roles, different values. Design in Night, then check in Day.")}<div style="position:absolute;left:56px;right:56px;top:176px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px">{mini("dark")}{mini("light")}</div></div>'
    return 'Language · Themes',W,H,body

# ------------- vocabulary boards
def vocab():
    src=open('/home/claude/night/scripts/vocabpages.py').read()
    src=src.replace("page=lambda path,m,body:w(path,m,CSS,body)","page=lambda *a,**k:None").split("for n,t in [('VocabNight'")[0]
    cwd=os.getcwd(); os.chdir(NIGHT+'/components'); ns={}; exec(src,ns); os.chdir(cwd)
    A,B,C,SHORT=ns['A'],ns['B'],ns['C'],ns['SHORT']
    out=[]
    for name,lst,start,kick,ttl,sub in [('Night terms',A,1,'Vocabulary · 01 to 08','Night terms','Depth, light, colour and keys. One short line, then the picture.'),('App regions',B,9,'Vocabulary · 09 to 16','App regions','The parts of every app. Use these names in briefs and in code.'),('Layers and feedback',C,17,'Vocabulary · 17 to 23','Layers and feedback','What floats, what rolls up, what tells you something.')]:
        cols=4; cw=440; gap=24; n=len(lst); rows=(n+cols-1)//cols
        W=56*2+cols*cw+(cols-1)*gap; rowh={'Night terms':400,'App regions':420,'Layers and feedback':560}[name]
        H=176+rows*rowh+(rows-1)*gap+56
        cards=''
        for i,(t,mock,d,u) in enumerate(lst):
            tok=re.sub(r'<[^>]+>','',u).strip()
            cards+=f'<section class="vc"><div class="num">{start+i:02d}</div><h2 class="t">{t}</h2><p class="d">{SHORT[t]}</p><div class="stage">{('<div style="zoom:.8;width:100%">'+mock+'</div>') if t=='Title bar' else mock}</div><div class="tokl">{tok}</div></section>'
        body=f'<div class="sheet tk-root" style="width:{W}px;height:{H}px">{head(kick,ttl,sub)}<div class="grid" style="position:absolute;left:56px;right:56px;top:176px;grid-template-columns:repeat({cols},minmax(0,1fr));grid-auto-rows:minmax({rowh}px,auto);gap:{gap}px">{cards}</div></div>'
        out.append((f'Vocabulary · {name}',W,H,body))
    return out

~~~~

### File: `canvas/screens.py`
~~~~python
from lib import *
B=[('#412','main','success','Passing','1m 42s','2 min ago'),('#411','feature/login','danger','Failed','2m 08s','14 min ago'),('#410','fix/cache','attention','Pending','—','31 min ago'),('#409','release/2.4','done','Merged','3m 15s','1 h ago'),('#408','main','success','Passing','1m 39s','2 h ago'),('#407','chore/deps','success','Passing','1m 51s','3 h ago'),('#406','feature/search','danger','Failed','1m 12s','5 h ago'),('#405','main','success','Passing','1m 44s','Yesterday')]
def blds(n): return [(f'#{412-i}',)+B[i%8][1:] for i in range(n)]
st=lambda k,t:f'<span class="tk-status tk-status--{k}">{t}</span>'
def table(rows,sel=0,a_row=None,a_tab=None):
    w=(12,26,18,16,28)
    th=''.join(f'<th scope="col" style="width:{p}%">{t}</th>' for p,t in zip(w,['Build','Branch','Status','Duration','Started']))
    body=''
    for i,(n,br,k,t,d,s) in enumerate(rows):
        c=' class="sel"' if i==sel else ''
        ca=' class="sel m"' if i==sel else ' class="m"'
        da=f' data-a="{a_row}"' if a_row and i==2 else ''
        body+=f'<tr{da}><th scope="row"{c}>{n}</th><td{c}>{br}</td><td{c}>{st(k,t)}</td><td{ca}>{d}</td><td{c}>{s}</td></tr>'
    return f'<table class="tk-table"{(" data-a=%s"%chr(34)+a_tab+chr(34)) if a_tab else ""}><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table>'
def panel(t,k,x,line,a=None):
    da=f' data-a="{a}"' if a else ''
    return f'<section class="tk-panel"{da}><div class="cvh heading" style="justify-content:space-between;margin-bottom:6px"><span>{t}</span>{st(k,x)}</div><div class="code-sm muted">{line}</div></section>'
PANELS=[('Tests','success','Passing','412 passed · 0 failed'),('Deploy','attention','Pending','waiting for review'),('Coverage','neutral','Draft','81.4% of lines'),('Queue','neutral','2 waiting','next: feature/login'),('Cache','success','Warm','94% of steps reused'),('Artifacts','done','Stored','3 files · 18 MB')]
def panels(n,cols,a1='panel',a3='panel3'):
    items=[panel(*PANELS[i],a=(a1 if i==0 else a3 if i==2 else None)) for i in range(n)]
    return f'<div class="grid" style="grid-template-columns:repeat({cols},minmax(0,1fr))">{"".join(items)}</div>'
LOG=[('13:41:58','npm ci','m'),('13:42:03','npm run lint','m'),('13:42:09','npm test','m'),('13:42:31','412 passed, 0 failed','ok'),('13:42:32','npm run build --prod','m'),('13:42:44','built in 12.1s','ok'),('13:42:45','docker push web-app:a1b2c3d','m'),('13:42:51','pushed','ok'),('13:42:52','deploy waiting for review','w'),('13:42:52','notified 2 reviewers','m'),('13:43:10','review requested by Sam','m'),('13:43:11','idle','m')]
def code(n,a=None):
    col={'m':'var(--text-secondary)','ok':'var(--success-fg)','w':'var(--attention-fg)'}
    da=f' data-a="{a}"' if a else ''
    ls=''.join(f'<div style="display:flex;gap:16px"><span style="color:var(--text-muted)">{t}</span><span style="color:{col[k]}">{x}</span></div>' for t,x,k in LOG[:n])
    return f'<div class="tk-code-block"{da} style="overflow:hidden">{ls}</div>'
def tabs(names,a=None):
    t=''.join(f'<span class="tk-tab{" is-active" if i==0 else ""}">{n}</span>' for i,n in enumerate(names))
    return f'<div class="tk-tabs"{(" data-a=%s"%chr(34)+a+chr(34)) if a else ""}>{t}</div>'
def head(branch='main',a='head'):
    return f'<div class="cvh" data-a="{a}"><h1 class="title-lg" style="margin:0">{branch}</h1><span data-a="badge">{st("success","Passing")}</span></div><p class="body muted" style="margin:0">Last build ran 2 min ago on every push to {branch}.</p>'
def titlebar(tw=280):
    return f'<header class="tk-title-bar" data-a="titlebar" style="grid-column:1/-1"><span style="display:flex;align-items:center;gap:12px;width:{56+tw-28}px;flex:none"><span class="tk-app-mark" style="background:var(--signature-teal)">B</span><span class="heading">Buildboard</span></span><span class="tk-bar-item" data-a="project">web-app{ic("chevd",14)}</span><span class="tk-bar-item" data-a="branch">{ic("branch",14)}main{ic("chevd",14)}</span><span style="flex:1"></span><span class="tk-bar-item" data-a="account"><span class="tk-app-mark" style="border-radius:999px;background:var(--signature-mauve);width:24px;height:24px;font-size:12px">S</span>Sam</span></header>'
def toolbar():
    return f'<div class="tk-toolbar" data-a="toolbar" style="grid-column:1/-1"><button class="tk-button tk-button--ghost">{ic("filter",18)}Filter</button><button class="tk-button tk-button--ghost">Sort</button><span class="tk-toolbar__spacer"></span><button class="tk-button tk-button--secondary" data-a="export">Export</button><button class="tk-button tk-button--primary" data-a="primary">New build</button></div>'
def rail():
    b=lambda n,act='',a='':f'<button class="tk-button tk-button--ghost tk-button--icon {act}" aria-label="{n}" {("data-a=%s"%chr(34)+a+chr(34)) if a else ""}>{ic(n)}</button>'
    return f'<nav class="tk-side-rail" data-a="rail" aria-label="Tool windows">{b("builds","is-active","railactive")}{b("search")}{b("chat")}{b("settings")}</nav>'
def toolwin(rows=('main','feature/login','fix/cache','release/2.4','chore/deps','feature/search')):
    h=['a1b2c3d','9f8e7d6','4c5d6e7','7a6b5c4','2d3e4f5','8b9a0c1']
    r=''.join(f'<div class="tk-row{" is-selected" if i==0 else ""}"{" data-a=rowsel" if i==0 else ""}>{n}<span class="code-sm muted" style="margin-left:auto">{h[i%6]}</span></div>' for i,n in enumerate(rows))
    return f'<aside class="tk-tool-window" data-a="toolwin"><div class="caption muted" style="margin-bottom:8px">BUILDS</div>{r}</aside>'
def rightrail():
    return f'<nav class="tk-right-rail" data-a="rightrail" aria-label="Panels"><div class="tk-rail-btn" data-a="r1">{ic("info")}</div><div class="tk-rail-btn" data-a="r2">{ic("bars")}<span class="tk-rail-btn__dot" data-a="dot"></span></div><div class="tk-rail-btn" data-a="r3">{ic("chat")}</div></nav>'
def statusbar():
    return f'<footer class="tk-status-bar" data-a="statusbar" style="grid-column:1/-1"><span style="color:var(--success-fg)">● Synced</span><span>main</span><span>3 jobs</span><span class="tk-bar-item" data-a="bell" style="margin-left:auto;height:24px;font:500 12px/16px var(--font-sans)">{ic("bell",16)}2 notices</span></footer>'
def inspector(iw,rows=4):
    kv=''.join(f'<div class="kv"><span>{k}</span><b>{v}</b></div>' for k,v in [('Branch','main'),('Commit','a1b2c3d'),('Started','2 min ago'),('Duration','1m 42s'),('Trigger','push')][:rows+1])
    jobs=''.join(f'<div class="tk-row" style="height:32px;padding:0 8px">{ic(i,16)}<span>{n}</span><span class="code-sm muted" style="margin-left:auto">{d}</span></div>' for i,n,d in [('ok','Lint','12s'),('ok','Test','31s'),('ok','Build','12s'),('warn','Deploy','waiting')])
    return f'<aside class="insp" data-a="inspector" style="width:{iw}px"><div class="cvh" style="justify-content:space-between"><span class="title">Build #412</span>{st("success","Passing")}</div>{tabs(["Details","Insights","Comments"],"insptabs")}<div class="col" style="gap:8px">{kv}</div><p class="sec" style="margin:8px 0 0">Jobs</p><div class="col" style="gap:2px">{jobs}</div><div class="rowf" style="margin-top:auto"><button class="tk-button tk-button--secondary">Re-run</button><button class="tk-button tk-button--ghost">Copy link</button></div></aside>'
def shell(w,h,tw,mid,iw=0,cols=None):
    c=cols or f'56px {tw}px minmax(0,1fr)'+(f' {iw}px' if iw else '')+' 56px'
    ins=inspector(iw) if iw else ''
    return f'<div class="tk-root" style="position:relative;width:{w}px;height:{h}px;display:grid;grid-template-rows:48px 52px minmax(0,1fr) 28px;grid-template-columns:{c};overflow:hidden;background:var(--surface-sunken)">{titlebar(tw)}{toolbar()}{rail()}{toolwin()}{mid}{ins}{rightrail()}{statusbar()}</div>'
def main(inner,pad=24,gap=24):
    return f'<main class="tk-canvas" data-a="canvas" style="display:flex;flex-direction:column;gap:{gap}px;min-width:0;padding:{pad}px">{inner}</main>'

# ---- desktop canvases
def mid_single():
    return main(f'<div style="display:grid;gap:4px">{head()}</div>{tabs(["Overview","Jobs","Logs"],"tabs")}{panels(3,3)}{table(blds(6),0,"row3","table")}{code(6,"code")}')
def mid_stages(w):
    stg=lambda t,k,x,jobs:f'<section class="tk-panel" {"data-a=stage1" if t=="Build" else ""}><div class="cvh heading" style="justify-content:space-between;margin-bottom:8px"><span>{t}</span>{st(k,x)}</div>'+''.join(f'<div class="tk-row" style="height:32px;padding:0 8px">{ic(i,16)}<span>{n}</span><span class="code-sm muted" style="margin-left:auto">{d}</span></div>' for i,n,d in jobs)+'</section>'
    S=[stg('Build','success','Done',[('ok','Install','8s'),('ok','Lint','12s'),('ok','Compile','21s')]),stg('Test','success','Done',[('ok','Unit','31s'),('ok','Browser','44s'),('ok','Types','9s')]),stg('Package','success','Done',[('ok','Image','18s'),('ok','Scan','11s'),('ok','Push','6s')]),stg('Deploy','attention','Waiting',[('warn','Approval','2 min'),('ok','Staging','—'),('ok','Region 1','—')])]
    return main(f'<div style="display:grid;gap:4px">{head()}</div>{tabs(["Overview","Jobs","Logs"],"tabs")}<div class="grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">{"".join(S)}</div><div class="grid" style="grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start">{table(blds(15),0,"row3","table")}{code(12,"code")}</div>',pad=32,gap=28)
def mid_big():
    q=''.join(f'<div class="tk-row" style="height:36px">{ic("play",16)}<span>{b}</span><span class="code-sm muted" style="margin-left:auto">{n}</span></div>' for b,n in [('feature/login','#413'),('release/2.5','#414')])
    return main(f'<div style="display:grid;gap:4px">{head()}</div>{tabs(["Overview","Jobs","Logs","Settings"],"tabs")}{panels(6,6)}<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:start">{table(blds(28),0,"row3","table")}<div class="col" style="gap:24px"><section class="tk-panel" data-a="queue"><div class="heading" style="margin-bottom:8px">Queue</div>{q}</section>{code(12,"code")}</div></div>',pad=32,gap=28)
def mid_split():
    one=lambda br,k,t,bk,bm,n:f'<div class="col" style="gap:20px;min-width:0"><div class="cvh"><h1 class="title-lg" style="margin:0">{br}</h1>{st(k,t)}</div><div class="tk-banner tk-banner--{bk}" {"data-a=banner" if bk=="danger" else ""}>{bm}</div>{panels(3,3,"p"+br[:1]+"1","p"+br[:1]+"3") if False else panels(3,3,None,None)}{table(blds(26) if bk!="danger" else blds(27)[1:],0,None,None)}{code(12)}</div>'
    return f'<main class="tk-canvas" data-a="canvas" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0;padding:0"><div data-a="splitA" style="padding:28px;min-width:0;border-right:1px solid var(--border-subtle)">{one("main","success","Passing","success","<b>Passing</b> 412 tests ran in 1m 42s.",8)}</div><div data-a="splitB" style="padding:28px;min-width:0">{one("feature/login","danger","Failed","danger","<b>Failed</b> 2 tests broke on step 3.",12)}</div></main>'

~~~~

### File: `canvas/sheets.py`
~~~~python
from screens import *
FR={'tl':(0,0),'t':(.5,0),'tr':(1,0),'l':(0,.5),'c':(.5,.5),'r':(1,.5),'bl':(0,1),'b':(.5,1),'br':(1,1)}
def spec(a,at,term,layer,why,tok,side=None,dx=0,dy=0): return dict(a=a,at=at,term=term,layer=layer,why=why,tok=tok,side=side,dx=dx,dy=dy)
def make_sheet(kick,title,sub,inner,sw,sh,specs,z,overlay=None,radius=12):
    rects=measure(inner,sw,sh)
    if overlay:
        inner=inner+overlay(rects); rects=measure(inner,sw,sh)
    pts=[]
    for i,s in enumerate(specs):
        x,y,w,h=rects[s['a']]; fx,fy=s['at'] if isinstance(s['at'],tuple) else FR[s['at']]
        px,py=x+w*fx+s['dx'],y+h*fy+s['dy']
        side=s['side'] or ('l' if px<sw/2 else 'r'); pts.append((i,px,py,side))
    M=48*z;HH=96*z;GAP=40*z;CW=320*z;CH=128*z;CG=14*z
    L=[p for p in pts if p[3]=='l'];R=[p for p in pts if p[3]=='r']
    SX=M+((CW+GAP) if L else 0);SY=M+HH
    W=SX+sw+((GAP+CW) if R else 0)+M;H=SY+sh+M
    t=max(1.5,1.25*z)
    order=[p[0] for p in sorted(L,key=lambda p:p[2])]+[p[0] for p in sorted(R,key=lambda p:p[2])]
    num={i:k+1 for k,i in enumerate(order)}
    def stack(side):
        items=sorted(side,key=lambda p:p[2]); ys=[];prev=-CH-CG
        for _,_,py,_ in items:
            top=max(py-CH/2,prev+CH+CG); ys.append(top); prev=top
        if ys and ys[-1]+CH>sh:
            ys[-1]=sh-CH
            for k in range(len(ys)-2,-1,-1): ys[k]=min(ys[k],ys[k+1]-CH-CG)
        return {it[0]:ys[k] for k,it in enumerate(items)}
    pos={};lines='';cards='';pins=''
    for side,grp in (('l',L),('r',R)):
        ys=stack(grp)
        for i,px,py,_ in grp:
            top=SY+ys[i]; cy=top+CH/2; pxs=SX+px; pys=SY+py
            if side=='l': cx=SX-GAP-CW; xe=SX-GAP; xm=SX-GAP/2
            else: cx=SX+sw+GAP; xe=cx; xm=SX+sw+GAP/2
            xa=min(xe,xm) if side=='l' else xm
            # card edge -> mid
            x1,x2=(xe,xm) if side=='l' else (xm,xe)
            lines+=f'<div class="ln" style="left:{min(x1,x2):.1f}px;top:{cy-t/2:.1f}px;width:{abs(x2-x1):.1f}px;height:{t:.1f}px"></div>'
            lines+=f'<div class="ln" style="left:{xm-t/2:.1f}px;top:{min(cy,pys):.1f}px;width:{t:.1f}px;height:{abs(pys-cy):.1f}px"></div>'
            lines+=f'<div class="ln" style="left:{min(xm,pxs):.1f}px;top:{pys-t/2:.1f}px;width:{abs(pxs-xm):.1f}px;height:{t:.1f}px"></div>'
            s=specs[i]
            cards+=f'<div class="co" style="left:{cx:.1f}px;top:{top:.1f}px;width:{CW:.1f}px;height:{CH:.1f}px"><span class="pin">{num[i]}</span><div class="co-top"><span class="co-term">{s["term"]}</span><span class="co-layer">{s["layer"]}</span></div><div class="co-why">{s["why"]}</div><div class="co-tok">{s["tok"]}</div></div>'
            pins+=f'<div class="pin" style="left:{pxs-14*z:.1f}px;top:{pys-14*z:.1f}px">{num[i]}</div>'
    hd=f'<div class="hdr" style="left:{M}px;top:{M}px"><div class="kick" style="font-size:{12*z}px;line-height:{16*z}px">{kick}</div><h1 class="ttl" style="font-size:{28*z}px;line-height:{36*z}px">{title}</h1><p class="sub mono muted" style="font-size:{13*z}px;line-height:{20*z}px;margin-top:{2*z}px">{sub}</p></div>'
    scr=f'<div class="scr" style="position:absolute;left:{SX}px;top:{SY}px;width:{sw}px;height:{sh}px;overflow:hidden;border-radius:{radius}px;outline:{max(1,z)}px solid var(--border-strong)">{strip_a(inner)}</div>'
    body=f'<div class="sheet tk-root" style="width:{W:.0f}px;height:{H:.0f}px;--z:{z}">{hd}{scr}{lines}{cards}{pins}</div>'
    return W,H,body

# ---------- overlays
def navmenu(l,t):
    it=lambda n,lab,c,cur=False:f'<div class="tk-nav-item{" is-current" if cur else ""}">{ic(n)}{lab}<span class="tk-nav-item__count">{c}</span></div>'
    return f'<div class="tk-nav-menu" data-a="navmenu" style="position:absolute;left:{l}px;top:{t}px"><div class="tk-nav-menu__search"><input class="tk-input" placeholder="Go to…" style="width:100%"></div><div class="tk-nav-menu__group">Places</div>{it("builds","Builds","128",True)}{it("play","Running","3")}{it("rerun","Scheduled","4")}{it("branch","Branches","12")}<div class="tk-nav-menu__group">Pinned</div>{it("filter","Failed this week","3")}</div>'
def switcher(l,t):
    r=lambda n,cur=False:f'<div class="tk-nav-item{" is-current" if cur else ""}">{ic("branch")}{n}</div>'
    return f'<div class="tk-switcher" data-a="switcher" style="position:absolute;left:{l}px;top:{t}px"><input class="tk-input" placeholder="Switch branch…"><div class="tk-nav-menu__group">Recent</div>{r("main",True)}{r("feature/login")}{r("fix/cache")}{r("release/2.4")}</div>'
def actionmenu(l,t):
    it=lambda n,lab,k,cls='':f'<div class="tk-action-item {cls}" {"data-a=dangeritem" if cls else ""}>{ic(n)}{lab}<span class="tk-kbd" {"data-a=kbd" if k=="F2" else ""}>{k}</span></div>'
    return f'<div class="tk-action-menu" data-a="actionmenu" style="position:absolute;left:{l}px;top:{t}px"><div class="tk-action-menu__title">#410 · fix/cache</div>{it("pencil","Rename","F2")}{it("copy","Copy hash","⌘C")}{it("rerun","Re-run","R")}<div class="tk-action-sep"></div>{it("trash","Delete build","⌫","tk-action-item--danger")}</div>'
def toast(l,t):
    return f'<div class="tk-toast" data-a="toast" style="position:absolute;left:{l}px;top:{t}px"><span class="tk-notice-icon" style="color:var(--success-fg)">{ic("ok")}</span><div><div class="tk-toast__title">Build finished</div><div class="tk-toast__msg">main passed in 42s. <span class="tk-link">View log</span></div></div></div>'
def peek(l,t):
    return f'<div class="tk-peek" data-a="peek" style="position:absolute;left:{l}px;top:{t}px"><div class="tk-peek__head">Insights {st("success","Healthy")}</div><div class="tk-peek__stat">Pass rate<b>98.2%</b></div><div class="tk-peek__stat">Median build<b>42s</b></div><div class="tk-peek__stat">Flaky tests<b>2</b></div><div class="tk-peek__foot">Updated 2 min ago · Click to open</div></div>'
def tray(right,bottom,width=520,a='tray'):
    row=lambda i,c,tt,m,tm,un=False:f'<div class="tk-notice-row{" is-unread" if un else ""}"><span class="tk-notice-icon" style="color:var(--{c}-fg)">{ic(i)}</span><div><div class="tk-notice-row__title">{tt}</div><div class="tk-notice-row__msg">{m}</div></div><span class="tk-notice-row__time">{tm}</span></div>'
    return f'<div class="tk-notice-tray" data-a="{a}" style="position:absolute;right:{right}px;bottom:{bottom}px;width:{width}px"><div class="tk-notice-tray__handle"></div><div class="tk-notice-tray__head"><span class="heading">Notices</span>{st("neutral","2 unread")}<button class="tk-button tk-button--ghost tk-button--sm" data-a="markall">Mark all read</button></div><div class="tk-notice-tray__body"><div class="tk-notice-tray__group">Today</div>{row("bad","danger","Build failed on step 3","fix/cache · 2 tests failed.","13:42",True)}{row("warn","attention","Review needed","Deploy to production waits for approval.","13:10",True)}<div class="tk-notice-tray__group">Earlier</div>{row("ok","success","Deployed v2.4.0","Live on all regions.","10 Dec")}</div></div>'

~~~~

### File: `canvas/phones.py`
~~~~python
from sheets import *
def mtop(back=False,title=None):
    if back:
        left=f'<button class="tk-button tk-button--ghost tk-button--icon" aria-label="Back" data-a="m_back" style="width:44px;height:44px">{ic("chevl",22)}</button><span class="heading" style="font-size:17px">{title}</span>'
        right=f'<span style="flex:1"></span><button class="tk-button tk-button--ghost tk-button--icon" aria-label="More" style="width:44px;height:44px">{ic("more",22)}</button>'
    else:
        left=f'<span class="tk-app-mark" style="background:var(--signature-teal)">B</span><span class="tk-bar-item" data-a="m_project" style="height:40px;font-size:16px;color:var(--text-primary)">web-app{ic("chevd",14)}</span>'
        right=f'<span style="flex:1"></span><div class="tk-rail-btn" data-a="m_bell" style="width:44px;height:44px">{ic("bell",22)}<span class="tk-rail-btn__dot" style="top:10px;right:10px"></span></div>'
    return f'<header class="tk-title-bar" data-a="m_top" style="height:56px;flex:none;padding:0 8px 0 {"8px" if back else "16px"}">{left}{right}</header>'
def mrow(n,br,k,t,d,a=None,ab=None):
    da=f' data-a="{a}"' if a else ''
    db=f' data-a="{ab}"' if ab else ''
    return f'<div class="mrow"{da}><div style="flex:1;min-width:0"><div class="control" style="color:var(--text-primary);font-size:16px;line-height:24px">{br} · {n}</div><div class="code-sm muted">{d}</div></div><span{db}>{st(k,t)}</span></div>'
def mtabbar():
    it=lambda n,l,act=False:f'<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;position:relative;color:{"var(--text-primary)" if act else "var(--text-secondary)"}">{"<span style=%sposition:absolute;top:-1px;left:30%%;right:30%%;height:2px;background:var(--accent-strong);border-radius:2px%s></span>"%(chr(34),chr(34)) if act else ""}{ic(n,22)}<span class="caption" style="font-size:11px">{l}</span></div>'
    return f'<nav data-a="m_tabbar" style="height:64px;flex:none;display:flex;background:var(--surface-chrome);border-top:1px solid var(--border-subtle)">{it("builds","Builds",True)}{it("search","Search")}{it("bell","Notices")}{it("settings","Settings")}</nav>'
def mroot(inner): return f'<div class="tk-root" style="position:relative;width:390px;height:844px;display:flex;flex-direction:column;background:var(--surface-base);overflow:hidden">{inner}</div>'
def m_list():
    tb=f'<div class="tk-tabs" data-a="m_tabs" style="padding:0 8px;flex:none"><span class="tk-tab is-active" style="height:44px">All</span><span class="tk-tab" style="height:44px">Failing</span><span class="tk-tab" style="height:44px">Mine</span></div>'
    rows=[mrow('#412','main','success','Passing','a1b2c3d · 1m 42s','m_row0','m_badge'),mrow('#411','feature/login','danger','Failed','9f8e7d6 · 2m 08s'),mrow('#410','fix/cache','attention','Pending','4c5d6e7 · running'),mrow('#409','release/2.4','done','Merged','7a6b5c4 · 3m 15s'),mrow('#408','main','success','Passing','2d3e4f5 · 1m 39s'),mrow('#407','chore/deps','success','Passing','8b9a0c1 · 1m 51s'),mrow('#406','feature/search','danger','Failed','1c2d3e4 · 1m 12s')]
    act=f'<div style="padding:12px 16px;background:var(--surface-chrome);border-top:1px solid var(--border-subtle);flex:none"><button class="tk-button tk-button--primary tk-button--lg" data-a="m_primary" style="width:100%">{ic("plus",18)}New build</button></div>'
    return mtop()+tb+f'<main style="flex:1;overflow:hidden;min-height:0">{"".join(rows)}</main>'+act+mtabbar()
def phone1(): return mroot(m_list())
def phone2():
    body=f'<main style="flex:1;overflow:hidden;padding:16px;display:flex;flex-direction:column;gap:12px;min-height:0"><div class="tk-banner tk-banner--success" data-a="m_banner"><b>Passing</b> 412 tests ran in 1m 42s.</div><div data-a="m_panel">{panel("Tests","success","Passing","412 passed · 0 failed")}</div>{panel("Deploy","attention","Pending","waiting for review")}<div class="tk-code-block" data-a="m_code" style="font-size:13px;line-height:20px;overflow:hidden"><div><span class="muted">13:42</span> <span style="color:var(--success-fg)">412 passed</span></div><div><span class="muted">13:42</span> built in 12.1s</div><div><span class="muted">13:42</span> pushed web-app</div><div><span class="muted">13:42</span> <span style="color:var(--attention-fg)">waiting for review</span></div></div></main>'
    sheet_items=''.join(f'<div class="tk-action-item {c}" {a} style="height:48px;padding:0 16px;font-size:16px;gap:12px">{ic(i,20)}{lab}</div>' for i,lab,c,a in [('pencil','Rename','','data-a=m_item1'),('copy','Copy hash','',''),('rerun','Re-run','','')])
    sheet=f'<div data-a="m_sheet" class="tk-action-menu" style="position:absolute;left:0;right:0;bottom:0;width:auto;border-radius:16px 16px 0 0;padding:8px 8px 16px"><div style="width:36px;height:4px;border-radius:999px;background:var(--border-strong);margin:0 auto 8px"></div><div class="tk-action-menu__title" style="padding:4px 16px 8px">main · #412</div>{sheet_items}<div class="tk-action-sep"></div><div class="tk-action-item tk-action-item--danger" data-a="m_danger" style="height:48px;padding:0 16px;font-size:16px;gap:12px">{ic("trash",20)}Delete build</div></div>'
    scrim=f'<div data-a="m_scrim" style="position:absolute;inset:0;background:rgba(18,15,14,.62)"></div>'
    return mroot(mtop(True,'main · #412')+body+scrim+sheet)
def phone3():
    row=lambda i,c,tt,m,tm,un=False,a='':f'<div class="tk-notice-row{" is-unread" if un else ""}" style="padding:12px"><span class="tk-notice-icon" style="color:var(--{c}-fg)" {a}>{ic(i)}</span><div><div class="tk-notice-row__title">{tt}</div><div class="tk-notice-row__msg">{m}</div></div><span class="tk-notice-row__time">{tm}</span></div>'
    tr=f'<div class="tk-notice-tray" data-a="m_tray" style="position:absolute;left:0;right:0;bottom:0;height:680px;max-height:680px;border-radius:16px 16px 0 0"><div class="tk-notice-tray__handle" data-a="m_handle" style="width:40px"></div><div class="tk-notice-tray__head"><span class="heading" style="font-size:17px">Notices</span><button class="tk-button tk-button--ghost tk-button--sm" data-a="m_markall">Mark all read</button></div><div class="tk-notice-tray__body"><div class="tk-notice-tray__group" data-a="m_group">Today</div><div data-a="m_unread">{row("bad","danger","Build failed on step 3","fix/cache · 2 tests failed.","13:42",True,"data-a=m_icon")}</div>{row("warn","attention","Review needed","Deploy to production waits for approval.","13:10",True)}{row("ok","success","Build finished","main passed in 42s.","12:58")}<div class="tk-notice-tray__group">Earlier</div>{row("ok","success","Deployed v2.4.0","Live on all regions.","10 Dec")}{row("warn","attention","Cache is cold","First build will be slower.","9 Dec")}{row("ok","success","Deployed v2.3.9","Live on all regions.","8 Dec")}</div></div>'
    scrim='<div style="position:absolute;inset:0;background:rgba(18,15,14,.62)"></div>'
    toast=f'<div class="tk-toast" data-a="m_toast" style="position:absolute;left:16px;right:16px;top:68px;max-width:none"><span class="tk-notice-icon" style="color:var(--success-fg)">{ic("ok")}</span><div><div class="tk-toast__title">Build finished</div><div class="tk-toast__msg">main passed in 42s.</div></div></div>'
    return mroot(m_list()+scrim+toast+tr)

def phone_sheets():
    z=1.0;out=[]
    s1=[spec('m_top',(.62,.5),'Title bar','Deck','Same bar, 56px on touch. Mark, project, bell.','size-titlebar 48 → 56 · surface-chrome','l'),
        spec('m_tabs','c','Tabs','Floor','Filter the list. Ember underline marks the active tab.','tk-tab · accent-strong 2px','l'),
        spec('m_row0','c','Row','Floor','72px tall for thumbs. Status sits right, with a word.','min-height 72 · border-subtle','l'),
        spec('m_tabbar','c','Tab bar','Deck','The Side rail drops to the bottom. Four items max.','surface-chrome · 64px · accent marker','l'),
        spec('m_project','tl','Switcher','Deck','Tap the project to open a Switcher sheet.','tk-bar-item · surface-raised','r',-6,-6),
        spec('m_bell','tl','Bell','Deck','Right rail icons move up into the Title bar.','tk-rail-btn · accent dot','r',2,2),
        spec('m_badge','tl','Status badge','Floor','Colour plus a word, as on desktop.','success-fg · success-subtle','r',2,-4),
        spec('m_primary','tl','Primary, large','Lift','44px, full width, one per screen. Ledge stays.','tk-button--lg · accent-edge','r',-6,-6)]
    s2=[spec('m_back','tl','Back','Deck','Ghost icon button. Always top left.','tk-button--ghost · 44px target','l',4,4),
        spec('m_banner','c','Banner','Floor','Says what is still true about this build.','tk-banner--success · space-3','l'),
        spec('m_panel','tl','Panel','Floor','Same flat Panel, stacked in one column.','border-subtle · radius-lg · space-4','l',6,6),
        spec('m_code','tl','Code block','Void','Logs stay mono, small, and clip at the edge.','surface-sunken · code-sm','l',6,6),
        spec('m_scrim','tr','Scrim','Float','Void at 62% dims everything behind a sheet.','surface-sunken · 62% alpha','r',-20,60),
        spec('m_sheet','tl','Action sheet','Float','On touch the Action menu becomes a bottom sheet.','surface-raised · radius 16 · 48px rows','r',24,10),
        spec('m_item1','r','No Kbd','Float','Shortcut keycaps are hidden on touch.','tk-kbd hidden · 48px rows','r',-24),
        spec('m_danger','tl','Danger item','Float','Delete sits last, in red, after a divider.','danger-fg · danger-subtle','r',24,6)]
    s3=[spec('m_toast','tl','Toast','Float','Just happened. Floats above the scrim, then fades.','surface-raised · shadow-popover','l',10,8),
        spec('m_tray',(.5,.93),'Notice tray','Float','Rolls up from the bottom. Keeps history.','surface-raised · 220ms rise','l'),
        spec('m_handle','c','Handle','Float','Drag it down to dismiss the tray.','border-strong · 36 × 4','l'),
        spec('m_group',(.9,.5),'Group label','Float','Today, Earlier. Caption role in Dim ink.','caption · text-muted','l'),
        spec('m_unread','tl','Unread dot','Float','Ember dot means unread. Opening clears it.','accent-strong · glow-ember','r',0,22),
        spec('m_unread',(.95,.5),'Notice row','Float','Icon, title, message, time. Colour is never alone.','danger-fg · notice-icon 20','r'),
        spec('m_markall','tl','Ghost action','Float','Quiet actions sit in the tray header.','tk-button--ghost · sm','r',0,-4)]
    for (k,t,sub,fn,sp) in [('Screen · Phone','Builds list','390 × 844 · touch · Night',phone1,s1),('Screen · Phone','Build detail with Action sheet','390 × 844 · touch · Night',phone2,s2),('Screen · Phone','Notice tray','390 × 844 · touch · Night',phone3,s3)]:
        W,H,b=make_sheet(k,t,sub,fn(),390,844,sp,z,radius=28); out.append((f'Phone · {t}',W,H,b))
    return out

~~~~

### File: `canvas/desks.py`
~~~~python
from phones import *
def desk_sheets():
    out=[]
    # ---------- 1080p workspace
    z=1.15
    inner=shell(1920,1080,280,mid_single())
    inner=inner  # base
    sp=[spec('titlebar',(.55,.5),'Title bar','Deck','App mark, project, branch, account.','size-titlebar 48 · surface-chrome','l'),
        spec('branch','tl','Switcher trigger','Deck','Project and branch each open a Switcher.','tk-bar-item · hover lifts','l',-4,-4),
        spec('railactive','tl','Side rail','Deck','Icons that open panels. Active one washed in Ember.','size-rail 56 · accent-strong marker','l',-2,-2),
        spec('rowsel',(.5,.5),'Tool window','Floor','Lists beside the rail. Selected row: Ember wash and marker.','size-sidebar 280 · accent-subtle','l'),
        spec('head',(.25,.5),'Canvas','Floor','Where the work happens. Title lg names the page.','surface-base · space-6 · title-lg','l'),
        spec('statusbar',(.15,.5),'Status bar','Deck','Sync, branch, counts and the notice bell.','size-statusbar 28 · caption','l'),
        spec('primary','tl','Primary button','Lift','One per view, far right, with a keycap ledge.','accent · accent-edge · size-control 36','r',-4,-4),
        spec('badge','tr','Status badge','Floor','Colour plus a word. Never colour alone.','success-fg · success-subtle · label','r',2,-2),
        spec('panel3','tr','Panel','Floor','Flat and bordered. Never a card, never a shadow.','border-subtle · radius-lg · space-4','r',-10,10),
        spec('table',(.97,.2),'Table','Floor','Plain rows. Mono for hashes. Selected row washes Ember.','border-subtle · code-sm · accent-subtle','r'),
        spec('code',(.97,.5),'Code block','Void','Logs and code sit down in the Void.','surface-sunken · code 14 / 22','r'),
        spec('r2','tl','Right rail','Deck','Panels about the selection. Dot means something changed.','size-rail 56 · accent dot','r',-2,-2)]
    inner=shell(1920,1080,280,main(f'<div style="display:grid;gap:4px">{head()}</div>{tabs(["Overview","Jobs","Logs"],"tabs")}{panels(3,3)}{table(blds(7),0,"row3","table")}{code(8,"code")}'))
    W,H,b=make_sheet('Screen · 1080p','Workspace','1920 × 1080 · desktop · Night',inner,1920,1080,sp,z); out.append(('1080p · Workspace',W,H,b))
    # ---------- 1080p floating layers
    def ov(r):
        b=r['branch'];rr=r['rightrail'];r1=r['r1'];r2=r['r2']
        return '<div style="position:absolute;inset:0;pointer-events:none">'+navmenu(64,108)+switcher(b[0],b[1]+b[3]+6)+actionmenu(900,520)+toast(1000,116)+f'<div class="tk-tooltip" data-a="tooltip" style="right:{1920-rr[0]+8}px;top:{r1[1]+7}px">Details <span class="tk-kbd">I</span></div>'+peek(rr[0]-272,r2[1]-6)+tray(72,28)+'</div>'
    sp=[spec('navmenu','tr','Nav menu','Float','Left. Places you go. Roomy, chrome-tinted.','surface-chrome · 264px · accent marker','l',-30,30),
        spec('switcher','tr','Switcher','Float','Opens under the Title bar item. Recent first.','surface-raised · 300px · search first','l',-30,40),
        spec('actionmenu','tl','Action menu','Float','Right. Things you do to the selection. Verbs.','surface-raised · 232px · 32px rows','l',-10,16),
        spec('kbd','c','Kbd','Float','Shortcuts sit at the right end of each item.','tk-kbd · text-secondary','l',14,0),
        spec('dangeritem','tl','Danger item','Float','Last, in red, after a divider.','danger-fg · danger-subtle','l',-8,8),
        spec('bell','tl','Notice bell','Deck','Opens the Notice tray. Count shows unread.','tk-bar-item · status bar','l',-2,-2),
        spec('toast','tr','Toast','Float','Just happened. Fades on its own after a few seconds.','surface-raised · shadow-popover · 360 max','r',-10,10),
        spec('tooltip','tl','Tooltip','Float','Hover names it. Kbd shows the shortcut.','text-primary fill · 400ms delay','r',-4,-4),
        spec('peek','tr','Peek','Float','Linger and it previews. Click opens the Inspector.','surface-raised · 260px · 700ms delay','r',-10,10),
        spec('tray','tl','Notice tray','Float','Rolls up from the bell. Keeps history.','surface-raised · 220ms rise · max 360','r',20,10)]
    inner=shell(1920,1080,280,main(f'<div style="display:grid;gap:4px">{head()}</div>{tabs(["Overview","Jobs","Logs"],"tabs")}{panels(3,3)}{table(blds(7),0,"row3","table")}{code(8,"code")}'))
    W,H,b=make_sheet('Screen · 1080p','Floating layers in context','1920 × 1080 · desktop · every layer open at once',inner,1920,1080,sp,z,ov); out.append(('1080p · Floating layers',W,H,b))
    # ---------- ultrawide
    z=1.5
    sp=[spec('titlebar',(.6,.5),'Title bar','Deck','Mark, project, branch, account. Aligned to the columns.','size-titlebar 48 · surface-chrome','l'),
        spec('railactive','tl','Side rail','Deck','Same 56px rail on every screen size.','size-rail 56 · accent-strong marker','l',-2,-2),
        spec('rowsel',(.5,.5),'Tool window','Floor','Stays 300px. Extra width never goes here.','size-sidebar 300 · accent-subtle','l'),
        spec('head',(.15,.5),'Canvas','Floor','Wide screens add columns, never bigger controls.','controls 36px · space-8 padding','l'),
        spec('stage1','tl','Panel row','Floor','Four Panels across, one per pipeline stage.','grid 4 × 1fr · gap space-4','l',10,10),
        spec('table','tl','Table','Floor','Fifteen rows fit with no scrolling.','border-subtle · rows 44px','l',20,20),
        spec('primary','tl','Primary button','Lift','Still one, still far right.','accent · accent-edge','r',-4,-4),
        spec('code',(.97,.5),'Code block','Void','Sits beside the Table when there is room.','surface-sunken · code 14 / 22','r'),
        spec('inspector',(.5,.45),'Inspector','Floor','Opens from the Right rail. Selection details.','width 440 · surface-base · border-subtle','r'),
        spec('insptabs',(.5,.5),'Tabs','Floor','Ember underline marks the active tab.','tk-tab · accent-strong 2px','r'),
        spec('r2','tl','Right rail','Deck','Panels about the selection. Dot means changed.','size-rail 56 · accent dot','r',-2,-2),
        spec('bell','tl','Status bar','Deck','Sync, branch, counts, bell.','size-statusbar 28 · caption','r',-2,-2)]
    inner=shell(3440,1440,300,mid_stages(3440),iw=440)
    W,H,b=make_sheet('Screen · Ultrawide','Pipeline, three panes','3440 × 1440 · 21:9 · Night',inner,3440,1440,sp,z); out.append(('Ultrawide · Pipeline',W,H,b))
    # ---------- 4K overview
    z=2.0
    sp=[spec('titlebar',(.6,.5),'Title bar','Deck','Mark, project, branch, account. Still 48px.','size-titlebar 48 · surface-chrome','l'),
        spec('railactive','tl','Side rail','Deck','56px at every size. Icons do not grow.','size-rail 56 · accent-strong marker','l',-2,-2),
        spec('rowsel',(.5,.5),'Tool window','Floor','320px here. Wider only when labels need it.','size-sidebar 320 · accent-subtle','l'),
        spec('head',(.15,.5),'Canvas','Floor','Density holds. Controls stay 36px at any size.','size-control 36 · space-8','l'),
        spec('panel','tl','Panel grid','Floor','Six across at 3840. Add columns, not size.','grid 6 × 1fr · gap space-4','l',12,12),
        spec('table',(.02,.5),'Table','Floor','Twenty-eight rows visible. No pagination needed.','border-subtle · rows 44px','l'),
        spec('primary','tl','Primary button','Lift','One per view, whatever the screen.','accent · accent-edge','r',-4,-4),
        spec('queue','tl','Short list','Floor','Short lists live in a Panel beside the Table.','tk-panel · tk-row 36','r',10,10),
        spec('code',(.97,.5),'Code block','Void','Capped at 12 lines, then scrolls.','surface-sunken · code 14 / 22','r'),
        spec('inspector',(.5,.45),'Inspector','Floor','Wider at 4K: 480px. Selection details and jobs.','width 480 · surface-base','r'),
        spec('r2','tl','Right rail','Deck','Same three icons, same dot.','size-rail 56 · accent dot','r',-2,-2),
        spec('bell','tl','Status bar','Deck','28px. Reads the same on any screen.','size-statusbar 28 · caption','r',-2,-2)]
    inner=shell(3840,2160,320,mid_big(),iw=480)
    W,H,b=make_sheet('Screen · 4K','Overview, everything in view','3840 × 2160 · 100% scale · Night',inner,3840,2160,sp,z); out.append(('4K · Overview',W,H,b))
    # ---------- 4K split
    def ov2(r):
        rr=r['rightrail']
        return '<div style="position:absolute;inset:0;pointer-events:none">'+toast(rr[0]-400,116)+tray(72,28,560)+'</div>'
    sp=[spec('splitA','tr','Split canvas','Floor','Compare two builds. Equal halves, one divider.','border-subtle divider · space-8','l',0,60),
        spec('rowsel',(.5,.5),'Tool window','Floor','Picks what fills each half.','size-sidebar 320 · accent-subtle','l'),
        spec('banner',(.82,.5),'Banner','Floor','Says what is still true. Stays until fixed.','tk-banner--danger · space-3','r'),
        spec('splitB',(.5,.62),'Half canvas','Floor','Same parts both sides, so differences stand out.','Panel · Table · Code block','r'),
        spec('toast','tr','Toast','Float','Just happened. Top right, clear of the banner.','surface-raised · shadow-popover','r',-10,10),
        spec('tray','tl','Notice tray','Float','Rolls up from the bell. Keeps history.','surface-raised · 220ms rise','r',20,10),
        spec('statusbar',(.1,.5),'Status bar','Deck','Bell lives at the far right.','size-statusbar 28 · caption','l')]
    inner=shell(3840,2160,320,mid_split(),cols='56px 320px minmax(0,1fr) 56px')
    W,H,b=make_sheet('Screen · 4K','Split canvas with notices','3840 × 2160 · compare two builds · Night',inner,3840,2160,sp,z,ov2); out.append(('4K · Split canvas',W,H,b))
    return out

~~~~

### File: `canvas/build.py`
~~~~python
import sys,json,datetime; sys.path.insert(0,'/home/claude/canvas')
from desks import *
from lang import palette,typeb,keys,day,vocab
os.makedirs(OUT,exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.dc.html'): os.remove(OUT+'/'+f)
lang=[('Main.dc.html',)+palette(),('Type.dc.html',)+typeb(),('Keys.dc.html',)+keys(),('Themes.dc.html',)+day()]
voc=[(n,)+b for n,b in zip(['VocabNightTerms.dc.html','VocabAppRegions.dc.html','VocabLayers.dc.html'],vocab())]
ph=[(n,)+(t,int(w),int(h),b) for n,(t,w,h,b) in zip(['Phone1Builds.dc.html','Phone2Detail.dc.html','Phone3Notices.dc.html'],phone_sheets())]
ds=desk_sheets()
dk=[(n,)+(t,int(w),int(h),b) for n,(t,w,h,b) in zip(['Desk1080Workspace.dc.html','Desk1080Layers.dc.html','Ultrawide.dc.html','UHD4KOverview.dc.html','UHD4KSplit.dc.html'],ds)]
rows=[('Language',lang),('Vocabulary',voc),('Phone · 390 × 844',ph),('1080p · 1920 × 1080',dk[0:2]),('Ultrawide · 3440 × 1440',dk[2:3]),('4K · 3840 × 2160',dk[3:5])]
boards={};order=[];notes={};cur=0;allf=[]
for rt,bl in rows:
    top=cur+300;x=0;rh=0
    for (fn,t,w,h,body) in bl:
        html=board_html(t,w,h,body); e=check(html,fn)
        if e: print('ERR',e)
        open(OUT+'/'+fn,'w').write(html); allf.append(fn)
        boards[fn]=dict(x=x,y=top,w=w,h=h,title=t); order.append(fn); x+=w+80; rh=max(rh,h)
    if len(bl)>1: notes['t_'+re.sub(r'\W+','',rt)]=dict(x=0,y=cur,text=rt,kind='title1',maxW=x-80)
    cur=top+rh+240
notes['howto']=dict(x=-880,y=300,w=760,fill='orange',size='m',text='How to read this canvas: drag to pan, pinch or scroll to zoom. Rows go Language, Vocabulary, then Screens at phone, 1080p, ultrawide and 4K. On every screen, numbered pins match the cards beside it. Each card names the Vocabulary term, its layer, and its tokens.')
idx={"v":3,"createdOnFiles":{"v":1,"at":datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')},"title":"Toolkit Canvas","launch":{"view":"canvas"},"pages":[],"boards":boards,"order":order,"notes":notes,
"designSystems":[{"title":"Toolkit Night","namespace":"toolkit-night","artifact":"https://claude.ai/artifact/7rkSKcrzFJGNXWP44jvJxH","version":"1797021973-aa74","copiedAt":datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')}]}
json.dump(idx,open(OUT+'/canvas.json','w'),indent=1)
print(len(allf),'boards; canvas',max(b['x']+b['w'] for b in boards.values()),'x',max(b['y']+b['h'] for b in boards.values()))
tot=sum(os.path.getsize(OUT+'/'+f) for f in allf); print(tot//1024,'KB')

~~~~

### File: `night/scripts/vocabpages.py`
~~~~python
import os
os.chdir('/home/claude/night/project/components')
exec(open('/home/claude/night/scripts/previews2.py').read().split('# Menus')[0])
CSS='''.it{padding:36px 0 8px}.num{font:500 12px/16px var(--font-mono);color:var(--accent-text);margin-bottom:4px}.t{font:600 26px/34px var(--font-sans);margin:0}
.d{font:400 17px/26px var(--font-sans);color:var(--text-secondary);margin:2px 0 16px}
.stage{background:var(--surface-sunken);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:40px 32px;min-height:220px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.stage>*{max-width:100%;zoom:1.25}
.col{display:grid;gap:10px;width:100%}.rowf{display:flex;gap:10px;align-items:center;flex-wrap:wrap}'''
SHORT={'Depth: Void, Deck, Floor, Lift, Float': 'Five layers. Nearer is lighter.', 'Edge light': 'A 1px highlight on raised surfaces.', 'Ember': 'Peach. For the one main action.', 'Ember glow': 'The only glow. Shows where you are.', 'Signal and Signal glow': 'Green, yellow, red, mauve. Always with a word.', 'Ink': 'Four text levels. Never pure white.', 'Keycap edge': 'A 2px ledge means press me.', 'Kbd': 'A tiny keycap for shortcuts.', 'Title bar': 'App mark, project, branch, account.', 'Toolbar': 'Actions for this view. One Primary.', 'Side rail': 'Icons that open menus and panels.', 'Tool window': 'Lists and trees beside the rail.', 'Canvas': 'Where the work happens.', 'Panel': 'Flat, bordered group. Never a card.', 'Right rail and Inspector': 'Hover for a name, linger for a Peek.', 'Status bar': 'Sync, branch, and the notice bell.', 'Nav menu': 'Left. Places to go.', 'Action menu': 'Right. Things to do.', 'Switcher': 'Swap project or branch.', 'Tooltip and Peek': 'Hover names it. Linger previews it.', 'Notice tray': 'Rolls up from the bell. Keeps history.', 'Toast and Banner': 'Toast: just happened. Banner: still true.', 'Status badge': 'Colour plus a word.'}
def items(lst,start=1):
    out=''
    for i,(t,mock,d,u) in enumerate(lst):
        out+=f'<section class="it"><div class="num">{start+i:02d}</div><h2 class="t">{t}</h2><p class="d">{SHORT[t]}</p><div class="stage">{mock}</div></section>'
    return '<div class="tk-root" data-theme="dark" style="padding:8px 24px">'+out+'</div>'
def bars(names):
    return '<div class="col">'+''.join(f'<div style="height:34px;border-radius:8px;background:var(--{t});border:1px solid var(--border-subtle);margin-left:{i*22}px;display:flex;align-items:center;padding:0 12px;font:600 13px/1 var(--font-sans);{"box-shadow:var(--shadow-popover),var(--edge-light);" if i>=3 else ""}">{n}</div>' for i,(n,t) in enumerate(names))+'</div>'

A=[
("Depth: Void, Deck, Floor, Lift, Float",bars([("Void","surface-sunken"),("Deck","surface-chrome"),("Floor","surface-base"),("Lift","surface-raised"),("Float","surface-raised")]),
 "Five named layers. In Night, nearer is lighter. Void holds wells and code, Deck is the app frame, Floor is where the work happens, Lift is for small pressable surfaces, Float is for menus and anything that hovers.","<b>surface-sunken · surface-chrome · surface-base · surface-raised</b>. Never skip two layers."),
("Edge light",'<div class="tk-action-menu" style="width:210px"><div class="tk-action-item">Rename<span class="tk-kbd">F2</span></div><div class="tk-action-item">Copy hash<span class="tk-kbd">⌘C</span></div></div>',
 "A 1px warm highlight on the top edge of a surface. It is how Night says this is nearer, without a heavy shadow.","<b>edge-light</b>. Lift and Float only."),
("Ember",'<div class="rowf"><button class="tk-button tk-button--primary">New build</button><span class="tk-status" style="background:var(--accent-subtle);color:var(--accent-text)">Selected</span><a class="tk-link" href="#">View log</a></div>',
 "The peach accent. It fills the one Primary button, marks the selected item and colours links. If everything is peach, nothing is.","<b>accent · accent-subtle · accent-text</b>. One Primary per view."),
("Ember glow",'<div class="rowf"><input class="tk-input" style="box-shadow:var(--glow-ember);border-color:var(--accent-strong);width:170px" value="feature/login"><button class="tk-button tk-button--primary" style="box-shadow:inset 0 -2px 0 var(--accent-edge),var(--glow-ember)">Build</button></div>',
 "The halo on a focused Input and a hovered Primary button. It is the only glow in the system, so it always means: this is where you are.","<b>glow-ember</b>. At most one glowing element per view."),
("Signal and Signal glow",'<div class="rowf"><span class="tk-status tk-status--success">Passing</span><span class="tk-status tk-status--attention">Pending</span><span class="tk-status tk-status--danger">Failed</span><span class="tk-status tk-status--done">Merged</span></div>',
 "Status colour. Go is green, Wait is yellow, Stop is red and Done is mauve. Every one carries a word, so colour is never alone. Only a live Go dot glows softly.","<b>success-fg · attention-fg · danger-fg · done-fg · glow-signal</b>."),
("Ink",'<div class="col"><div style="font:600 20px/28px var(--font-sans);color:var(--text-primary)">Bright · build finished</div><div style="font:500 17px/24px var(--font-sans);color:var(--text-secondary)">Soft · main passed in 42s</div><div style="font:400 14px/20px var(--font-sans);color:var(--text-muted)">Dim · updated 2 min ago</div><div style="font:400 14px/20px var(--font-sans);color:var(--text-disabled)">Off · disabled label</div></div>',
 "Text comes in four levels. Bright for content, Soft for support, Dim for hints and times, Off for disabled only. Never pure white.","<b>text-primary · text-secondary · text-muted · text-disabled</b>."),
("Keycap edge",'<div class="rowf"><button class="tk-button tk-button--primary">Create</button><button class="tk-button tk-button--secondary">Export</button><button class="tk-button tk-button--danger">Delete</button><button class="tk-button tk-button--ghost">Filter</button></div>',
 "A 2px ledge under pressable buttons. Pressing pushes the key down onto it. Ghost buttons are quiet, so they have no ledge. A ledge always means press me.","<b>accent-edge · border-strong · danger-fg</b>."),
("Kbd",'<div class="rowf"><span class="tk-kbd">⌘</span><span class="tk-kbd">K</span><span class="tk-kbd">F2</span><span class="tk-kbd">Esc</span></div>',
 "A tiny keycap that shows a keyboard shortcut. It sits at the right end of menu items and inside tooltips.","<b>.tk-kbd</b>."),
]
page=lambda path,m,body:w(path,m,CSS,body)
page('VocabNight/preview.html','<!-- @dsCard group="Vocabulary" height=2200 page subtitle="Night terms: depth, light, colour and keys. Each item is pictured, then described" -->',items(A))

shellbit=lambda inner,h='':f'<div style="width:100%;{h}">{inner}</div>'
B=[
("Title bar",shellbit('<div class="tk-title-bar" style="border-radius:10px;border:1px solid var(--border-subtle)"><span class="tk-app-mark" style="background:var(--signature-teal)">B</span><span class="tk-bar-item">Buildboard / web-app'+ic('chev')+'</span><span class="tk-bar-item">main'+ic('chev')+'</span><span style="margin-left:auto" class="tk-bar-item">Sam</span></div>'),
 "The top strip on the Deck. It holds the App mark, the project and branch (each opens a Switcher) and the account. Hovering an item lifts it onto a small ledge.","<b>size-titlebar 48 · surface-chrome</b>."),
("Toolbar",shellbit('<div class="tk-toolbar" style="border-radius:10px;border:1px solid var(--border-subtle)"><button class="tk-button tk-button--ghost">Filter</button><button class="tk-button tk-button--ghost">Sort</button><span class="tk-toolbar__spacer"></span><button class="tk-button tk-button--secondary">Export</button><button class="tk-button tk-button--primary">New build</button></div>'),
 "The row of actions for the current view. Ghost buttons on the left, other actions in the middle, and at most one Primary button on the far right.","<b>size-toolbar 52 · surface-chrome</b>."),
("Side rail",f'<div class="tk-side-rail" style="height:170px;width:56px;border-radius:10px;border:1px solid var(--border-subtle)"><button class="tk-button tk-button--ghost tk-button--icon is-active"><svg viewBox="0 0 24 24">{I["box"]}</svg></button><button class="tk-button tk-button--ghost tk-button--icon"><svg viewBox="0 0 24 24">{I["star"]}</svg></button><button class="tk-button tk-button--ghost tk-button--icon"><svg viewBox="0 0 24 24">{I["clock"]}</svg></button></div>',
 "A strip of icon buttons on the left. The active one is washed in Ember with a thin marker. Clicking an icon opens the Nav menu or a Tool window.","<b>size-rail 56 · accent-strong marker</b>."),
("Tool window",'<div class="tk-tool-window" style="width:230px;border-radius:10px;border:1px solid var(--border-subtle)"><div class="caption" style="color:var(--text-muted);margin-bottom:8px">Builds</div><div class="tk-row is-selected">main<span class="code-sm" style="margin-left:auto;color:var(--text-muted)">a1b2c3d</span></div><div class="tk-row">feature/login</div><div class="tk-row">fix/cache</div></div>',
 "A panel beside the rail for lists and trees. The selected row has an Ember wash and a 3px marker. It is on the Floor and can be resized or closed.","<b>size-sidebar 280 · accent-subtle</b>."),
("Canvas",'<div class="tk-canvas" style="width:100%;border-radius:10px;border:1px solid var(--border-subtle);padding:20px"><h3 class="title-lg" style="margin:0 0 4px">main</h3><p class="body" style="margin:0;color:var(--text-secondary)">Every push runs the full suite.</p></div>',
 "The main work area. It holds the page title in the largest text role and everything the person came to do. Most pixels in any app are Canvas.","<b>surface-base · space-6 padding · title-lg</b>."),
("Panel",'<div class="tk-panel" style="width:100%"><div class="heading" style="margin-bottom:6px;display:flex;gap:8px;align-items:center">Tests <span class="tk-status tk-status--success">Passing</span></div><div class="code-sm" style="color:var(--text-muted)">412 passed · 0 failed</div></div>',
 "A flat, bordered group of related content on the Canvas. It never casts a shadow and never has a keycap edge. Call it a Panel, never a card.","<b>border-subtle · radius-lg · space-4</b>."),
("Right rail and Inspector",'<div class="rowf" style="align-items:flex-start"><div class="tk-right-rail" style="height:150px;border-radius:10px;border:1px solid var(--border-subtle)"><div class="tk-rail-btn">'+ic('info')+'</div><div class="tk-rail-btn" style="background:var(--surface-hover)">'+ic('chart')+'<span class="tk-rail-btn__dot"></span></div><div class="tk-rail-btn">'+ic('chat')+'</div></div><div class="tk-peek" style="width:200px;padding:12px"><div class="tk-peek__head">Insights</div><div class="tk-peek__stat">Pass rate<b>98.2%</b></div></div></div>',
 "Icons on the right edge for panels about the selection: Details, Insights, Comments. Hovering shows a Tooltip, lingering shows a Peek, clicking opens the full Inspector. A dot means something changed.","<b>size-rail 56 · at most 5 icons</b>."),
("Status bar",'<div class="tk-status-bar" style="width:100%;border-radius:10px;border:1px solid var(--border-subtle)"><span style="color:var(--success-fg)">● Synced</span><span>main</span><span style="margin-left:auto;color:var(--text-primary)">2 notices</span></div>',
 "The thin strip at the bottom. It shows sync state, branch and counts, and the bell on the right opens the Notice tray.","<b>size-statusbar 28 · caption</b>."),
]
page('VocabRegions/preview.html','<!-- @dsCard group="Vocabulary" height=2300 page subtitle="App regions: each part of the shell pictured, then described" -->',items(B,9))

C=[
("Nav menu",nav(),"The left floating menu. It holds places to go: views, saved filters, pinned items and recents. Search comes first. It never holds actions.","<b>surface-chrome · 264px · accent-subtle marker</b>."),
("Action menu",act(),"The right floating menu. It holds things to do to the selection: commands, toggles, submenus and, last, the destructive action. Shortcuts show as keycaps.","<b>surface-raised · 232px · 32px rows</b>."),
("Switcher",'<div class="tk-switcher"><input class="tk-input" placeholder="Switch project…"><div class="tk-nav-menu__group" style="padding-top:4px">Recent</div><div class="tk-nav-item is-current">web-app</div><div class="tk-nav-item">api-gateway</div><div class="tk-nav-item">docs-site</div></div>',
 "Opens from the Title bar. It swaps one kind of object only: all projects, or all branches. Search, then recents, then everything.","<b>surface-raised · 300px</b>."),
("Tooltip and Peek",peek()+'<span class="tk-tooltip" style="position:static;margin-left:12px">Insights<span class="tk-kbd">I</span></span>',
 "Hover an icon for 400ms and a Tooltip names it. Linger for 700ms and a Peek shows a read-only summary: one status, up to three figures, and how fresh it is.","<b>shadow-popover · 260px Peek</b>."),
("Notice tray",tray().replace('class="tk-notice-tray"','class="tk-notice-tray" style="border-radius:10px;width:100%"'),"Rolls up from the Status bar bell. It keeps the history of every notice, newest first, grouped Today and Earlier, with unread dots.","<b>surface-raised · 220ms rise · max 360px</b>."),
("Toast and Banner",'<div class="col"><div class="tk-toast"><span style="color:var(--success-fg)">'+ICON['check']+'</span><div><div class="tk-toast__title">Build finished</div><div class="tk-toast__msg">main passed in 42s. <a class="tk-link" href="#">View log</a></div></div></div><div class="tk-banner tk-banner--attention">'+ICON['alert']+'<span><b>Review needed.</b> Deploy waits for approval.</span></div></div>',
 "A Toast reports something that just happened and fades out. A Banner sits on the Canvas while a state lasts. Every Toast is also saved in the Notice tray.","<b>.tk-toast · .tk-banner--attention</b>."),
("Status badge",'<div class="rowf"><span class="tk-status tk-status--success">Passing</span><span class="tk-status tk-status--attention">Pending</span><span class="tk-status tk-status--danger">Failed</span><span class="tk-status tk-status--done">Merged</span><span class="tk-status tk-status--neutral">Draft</span></div>',
 "A small label that pairs a status colour with a word. Place it after the thing it describes. It is never clickable.","<b>.tk-status--success · --attention · --danger · --done · --neutral</b>."),
]
page('VocabLayers/preview.html','<!-- @dsCard group="Vocabulary" height=3300 page subtitle="Floating layers and feedback: each pictured, then described" -->',items(C,17))
for n,t in [('VocabNight','Night terms'),('VocabRegions','App regions'),('VocabLayers','Floating layers and feedback')]:
    open(f'{n}/README.md','w').write(f'# Vocabulary: {t}\n\nEach item is shown as a picture first, then described, in order down the page. The names here are the shared vocabulary: use them in UI copy, code and prompts.\n')

~~~~

### File: `night/scripts/live.py`
~~~~python
import os
os.chdir('/home/claude/night/project/components')
src=open('/home/claude/night/scripts/previews2.py').read()
exec(src.split('# Menus')[0])
html=f'''<!-- @dsCard group="Start here" height=660 page subtitle="Try it: hover the top bar and right rail, open both menus, roll up the Notice tray" -->
<!doctype html>
<html><head><meta charset="utf-8"><style>
body{{margin:0}}
.live{{position:relative;height:640px;display:grid;grid-template-rows:48px 52px 1fr 28px;grid-template-columns:56px 1fr 56px;overflow:hidden;border:1px solid var(--border-subtle);border-radius:var(--radius-lg);background:var(--surface-sunken)}}
.live .tk-title-bar,.live .tk-toolbar,.live .tk-status-bar{{grid-column:1/-1}}
.canvas{{background:var(--surface-base);padding:var(--space-6);overflow:hidden}}
.layer{{position:absolute;z-index:5;display:none}} .layer.open{{display:block}}
.rowx{{display:flex;align-items:center;gap:12px}} .rowx .tk-status{{margin-left:auto}} .rowx .more{{opacity:0}} .tk-row:hover .more{{opacity:1}}
.hint{{font:400 13px/18px var(--font-sans);color:var(--text-muted);margin-top:var(--space-4)}}
#tip{{display:none;z-index:6}}
.bell{{display:inline-flex;align-items:center;gap:6px;color:var(--text-primary);cursor:pointer;padding:2px 6px;border-radius:var(--radius-sm)}} .bell:hover{{background:var(--surface-hover)}}
#tray{{left:56px;right:56px;bottom:28px}}
</style></head>
<body>
<div class="tk-root" id="root" data-theme="dark" style="padding:12px">
<div class="live" id="live">
  <header class="tk-title-bar">
    <span class="tk-app-mark" style="background:var(--signature-teal)">B</span>
    <span class="tk-bar-item" id="proj">Buildboard / web-app{ic('chev')}</span>
    <span class="tk-bar-item">main{ic('chev')}</span>
    <span class="tk-bar-item" style="margin-left:auto" id="theme">Day</span>
  </header>
  <div class="tk-toolbar"><button class="tk-button tk-button--ghost">Filter</button><span class="tk-toolbar__spacer"></span><button class="tk-button tk-button--secondary">Export</button><button class="tk-button tk-button--primary">New build</button></div>
  <nav class="tk-side-rail"><button class="tk-button tk-button--ghost tk-button--icon is-active" id="navbtn" aria-label="Builds"><svg viewBox="0 0 24 24">{I['box']}</svg></button><button class="tk-button tk-button--ghost tk-button--icon" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg></button></nav>
  <main class="canvas">
    <h1 class="title-lg" style="margin:0 0 4px">Recent builds</h1>
    <p class="body" style="margin:0 0 16px;color:var(--text-secondary)">Hover a row and click ⋯, or right-click it.</p>
    <div class="tk-row is-selected rowx" data-row>main <span class="code-sm" style="color:var(--text-muted)">a1b2c3d</span><span class="tk-status tk-status--success">Passing</span><button class="tk-button tk-button--ghost tk-button--sm more" aria-label="Actions">⋯</button></div>
    <div class="tk-row rowx" data-row>feature/login <span class="code-sm" style="color:var(--text-muted)">9f8e7d6</span><span class="tk-status tk-status--attention">Pending</span><button class="tk-button tk-button--ghost tk-button--sm more" aria-label="Actions">⋯</button></div>
    <div class="tk-row rowx" data-row>fix/cache <span class="code-sm" style="color:var(--text-muted)">4c5d6e7</span><span class="tk-status tk-status--danger">Failed</span><button class="tk-button tk-button--ghost tk-button--sm more" aria-label="Actions">⋯</button></div>
    <p class="hint">Try: the Builds icon (left) · the project name (top) · the icons on the right · the bell (bottom right) · Espresso (top right).</p>
  </main>
  <aside class="tk-right-rail" style="border-left:1px solid var(--border-subtle)">
    <div class="tk-rail-btn" data-tip="Details" data-key="D">{ic('info')}</div>
    <div class="tk-rail-btn" data-tip="Insights" data-key="I" data-peek>{ic('chart')}<span class="tk-rail-btn__dot"></span></div>
    <div class="tk-rail-btn" data-tip="Comments" data-key="C">{ic('chat')}</div>
  </aside>
  <footer class="tk-status-bar"><span style="color:var(--success-fg)">● Synced</span><span>main</span><span class="bell" id="bell" style="margin-left:auto"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">{I['bell']}</svg>2</span></footer>

  <div class="layer tk-anim-pop" id="nav" style="left:64px;top:104px">{nav()}</div>
  <div class="layer tk-anim-pop" id="act">{act()}</div>
  <div class="layer tk-anim-pop" id="sw" style="left:44px;top:46px"><div class="tk-switcher"><input class="tk-input" placeholder="Switch project…"><div class="tk-nav-menu__group" style="padding-top:4px">Recent</div><div class="tk-nav-item is-current">web-app</div><div class="tk-nav-item">api-gateway</div><div class="tk-nav-item">docs-site</div></div></div>
  <div class="layer tk-anim-pop" id="peek" style="right:64px;top:150px">{peek()}</div>
  <span class="tk-tooltip" id="tip"></span>
  <div class="layer tk-anim-rise" id="tray">{tray()}</div>
</div></div>
<script>
const $=s=>document.querySelector(s), live=$('#live'), layers=['#nav','#act','#sw','#peek','#tray'];
const close=(except)=>layers.forEach(l=>{{if(l!==except)$(l).classList.remove('open')}});
const toggle=(id)=>{{const el=$(id);const o=!el.classList.contains('open');close(id);el.classList.toggle('open',o);}};
$('#navbtn').onclick=e=>{{e.stopPropagation();toggle('#nav')}};
$('#proj').onclick=e=>{{e.stopPropagation();toggle('#sw')}};
$('#bell').onclick=e=>{{e.stopPropagation();toggle('#tray')}};
$('#theme').onclick=e=>{{const r=$('#root');const d=r.dataset.theme==='dark';r.dataset.theme=d?'light':'dark';e.target.textContent=d?"Night":"Day"}};
const openAct=(x,y)=>{{const b=live.getBoundingClientRect();const a=$('#act');close('#act');a.style.left=Math.min(x-b.left,b.width-300)+'px';a.style.top=Math.min(y-b.top,b.height-330)+'px';a.classList.add('open')}};
document.querySelectorAll('[data-row]').forEach(r=>{{r.oncontextmenu=e=>{{e.preventDefault();openAct(e.clientX,e.clientY)}};r.querySelector('.more').onclick=e=>{{e.stopPropagation();const k=e.target.getBoundingClientRect();openAct(k.right-232,k.bottom+4)}}}});
let t1,t2;const tip=$('#tip');
document.querySelectorAll('[data-tip]').forEach(btn=>{{
  btn.onmouseenter=()=>{{clearTimeout(t1);clearTimeout(t2);t1=setTimeout(()=>{{const b=live.getBoundingClientRect(),k=btn.getBoundingClientRect();tip.innerHTML=btn.dataset.tip+'<span class="tk-kbd">'+btn.dataset.key+'</span>';tip.style.display='block';tip.style.right=(b.right-k.left+8)+'px';tip.style.top=(k.top-b.top+8)+'px'}},400);
    if(btn.hasAttribute('data-peek'))t2=setTimeout(()=>{{tip.style.display='none';close('#peek');$('#peek').classList.add('open')}},700)}};
  btn.onmouseleave=()=>{{clearTimeout(t1);clearTimeout(t2);tip.style.display='none'}};
}});
$('#peek').onmouseleave=()=>$('#peek').classList.remove('open');
document.addEventListener('click',e=>{{if(!e.target.closest('.layer'))close()}});
document.addEventListener('keydown',e=>{{if(e.key==='Escape')close()}});
</script>
</body></html>
'''
open('LiveShell/preview.html','w').write(html)

~~~~

### File: `night/scripts/tokens.py`
~~~~python
import json, sys, os

def lum(h):
    h = h.lstrip('#')
    r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def cr(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

C = [
  ("surface-base", "#f6f1ea", "#1f1b19", "Cream / espresso. The Canvas: behind documents, lists and editors. Default page background."),
  ("surface-chrome", "#eee7dd", "#181513", "App Chrome: Title bar, Toolbar, Side rail, Tool window headers, Status bar."),
  ("surface-sunken", "#e5dccf", "#120f0e", "Wells: code blocks, gutters, the empty area of the Side rail."),
  ("surface-raised", "#fcfaf6", "#29231f", "Floating layers: Popovers, Menus, Dialogs, Toasts. Always with shadow-popover."),
  ("surface-hover", "#e9e1d5", "#2f2824", "Hover fill for rows, Tabs, Icon buttons and Ghost buttons."),
  ("border-subtle", "#d9cfc1", "#352e2a", "Hairline dividers between Panels, rows and Chrome regions. Decorative only."),
  ("border-strong", "#827365", "#857769", "Edges of controls that must be seen: Inputs, Checkboxes, Secondary buttons. 3:1 on every surface."),
  ("text-primary", "#4a3e35", "#ede3d9", "Titles, body copy and values on every surface-* token."),
  ("text-secondary", "#5c4f44", "#d2c5b8", "Supporting copy, inactive Tabs, table headers on every surface-* token."),
  ("text-muted", "#665848", "#b8aa9c", "Hints, timestamps, placeholders and Status bar items on every surface-* token."),
  ("text-disabled", "#a3968a", "#6e6259", "Disabled labels only (exempt from contrast). Never for information."),
  ("accent", "#f28a4a", "#fa9d5f", "Toolkit peach: Primary button fill, progress fills, the app's one loud colour. Text on it uses on-accent."),
  ("accent-hover", "#f59c63", "#fcb17f", "Hover fill for anything filled with accent (lighter: the key lifts)."),
  ("accent-edge", "#b9500e", "#b85c22", "The keycap edge: 2px ledge under Primary buttons and the app mark. Removed when pressed."),
  ("on-accent", "#2a1b12", "#1a120d", "Espresso text and icons on accent and accent-hover."),
  ("accent-strong", "#b9500e", "#fa9d5f", "Thin accent marks on surfaces: active Tab underline, selected-row marker, Side rail marker, checkbox ticks. 3:1 on every surface."),
  ("accent-text", "#9c440c", "#fa9d5f", "Links and accent text on every surface-* token."),
  ("accent-subtle", "#f9dcc6", "#40291b", "Selected rows and items, current Tab fill. Text on it stays text-primary."),
  ("focus-ring", "{accent-strong}", "{accent-strong}", "2px solid focus outline, 2px offset, on every focusable element. 3:1 on every surface."),
  ("success-fg", "#246518", "#a6e3a1", "Success (GitHub-style): passing, online, saved. Text and icons on surface-* and success-subtle."),
  ("success-subtle", "#d9ebcf", "#21301f", "Success Status badge and Banner fill."),
  ("attention-fg", "#6e5200", "#f9e2af", "Attention: pending, review, warning. Yellow, never peach. Text on surface-* and attention-subtle."),
  ("attention-subtle", "#f1e6bd", "#363019", "Attention Status badge and Banner fill."),
  ("danger-fg", "#b80d32", "#f38ba8", "Danger: failed, error, destructive. Text, icons and the Danger button outline on surface-* and danger-subtle."),
  ("danger-subtle", "#f6d6d9", "#3d2328", "Danger Status badge and Banner fill; hover of destructive Menu items."),
  ("danger", "#c40e35", "#f38ba8", "Solid fill of the confirming Danger button inside a Dialog only."),
  ("on-danger", "#ffffff", "#120f0e", "Text on danger fills."),
  ("done-fg", "#7429d6", "#cba6f7", "Done: merged, archived, closed. Text and icons on surface-* and done-subtle."),
  ("done-subtle", "#e9dcf7", "#30263d", "Done Status badge fill."),
  ("neutral-subtle", "#e5dccf", "#2f2824", "Neutral Status badge fill (draft, idle). Text uses text-secondary."),
  ("signature-mauve", "#8839ef", "#cba6f7", "App Signature option: the app mark and Title bar dot only. Never status or actions."),
  ("signature-teal", "#127c82", "#94e2d5", "App Signature option: mark and Title bar dot only."),
  ("signature-pink", "#b6458f", "#f5c2e7", "App Signature option: mark and Title bar dot only."),
  ("signature-blue", "#1e66f5", "#89b4fa", "App Signature option: mark and Title bar dot only."),
]
V = {n: (l, d) for n, l, d, _ in C}
for n,(l,d) in list(V.items()):
    if l.startswith("{"): V[n]=V[l[1:-1]]
surfaces = ["surface-base", "surface-chrome", "surface-sunken", "surface-raised", "surface-hover"]
checks = []
for t in ["text-primary", "text-secondary", "text-muted", "accent-text", "success-fg", "attention-fg", "danger-fg", "done-fg"]:
    for s in surfaces:
        checks.append((t, s, 4.5))
for t in ["border-strong", "focus-ring", "accent-strong", "danger-fg"]:
    for s in surfaces:
        checks.append((t, s, 3))
for a, b in [("on-accent", "accent"), ("on-accent", "accent-hover"), ("text-primary", "accent-subtle"), ("on-danger", "danger"),
             ("text-primary", "accent-subtle"), ("success-fg", "success-subtle"), ("attention-fg", "attention-subtle"),
             ("danger-fg", "danger-subtle"), ("done-fg", "done-subtle"), ("text-secondary", "neutral-subtle"),
             ("accent-text", "accent-subtle")]:
    checks.append((a, b, 4.5))
for s in ["signature-mauve", "signature-teal", "signature-pink", "signature-blue"]:
    for g in ["surface-base", "surface-chrome"]:
        checks.append((s, g, 3))
fails = 0
for a, b, need in checks:
    for i, th in enumerate(["light", "dark"]):
        r = cr(V[a][i], V[b][i])
        if r < need:
            fails += 1
            print(f"FAIL {th}: {a} on {b} = {r:.2f} (need {need})")
print("fails:", fails)

if len(sys.argv) > 1:
    tokens = {
      "name": "Toolkit Night", "version": 1,
      "color": {"themes": [{"id": "dark", "name": "Night"}, {"id": "light", "name": "Day"}],
                "tokens": [{"name": n, "value": {"light": l, "dark": d}, "usage": u} for n, l, d, u in C]},
      "type": {
        "fonts": [],
        "families": {"sans": "\"IBM Plex Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
                     "mono": "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, monospace"},
        "groups": [
          {"name": "Titles", "family": "sans", "styles": [
            {"name": "title-lg", "fontSize": "28px", "lineHeight": "36px", "fontWeight": 600, "letterSpacing": "-0.01em", "sample": "Project overview", "usage": "Page title. One per view, top of the Canvas."},
            {"name": "title", "fontSize": "20px", "lineHeight": "28px", "fontWeight": 600, "sample": "Recent builds", "usage": "Section and Dialog titles."},
            {"name": "heading", "fontSize": "15px", "lineHeight": "22px", "fontWeight": 600, "sample": "Settings", "usage": "Panel and Tool window headers, card titles."}]},
          {"name": "Reading", "family": "sans", "styles": [
            {"name": "prose", "fontSize": "17px", "lineHeight": "28px", "fontWeight": 400, "sample": "Toolkit apps start quiet and get out of your way.", "usage": "Storytelling: onboarding, release notes, long explanations. Max line length 70ch."},
            {"name": "body", "fontSize": "15px", "lineHeight": "24px", "fontWeight": 400, "sample": "Changes are saved as you work.", "usage": "Explained text: descriptions, help text, empty states."}]},
          {"name": "Interface", "family": "sans", "styles": [
            {"name": "control", "fontSize": "14px", "lineHeight": "20px", "fontWeight": 500, "sample": "Save changes", "usage": "Buttons, Menu items, Tabs, list rows, Input values."},
            {"name": "notice", "fontSize": "14px", "lineHeight": "20px", "fontWeight": 400, "sample": "Build finished in 42s.", "usage": "Notifications: Toast and Banner messages. The notice title uses heading."},
            {"name": "label", "fontSize": "13px", "lineHeight": "18px", "fontWeight": 500, "sample": "Branch", "usage": "Form field labels and Status badges."},
            {"name": "caption", "fontSize": "12px", "lineHeight": "16px", "fontWeight": 500, "letterSpacing": "0.02em", "sample": "Updated 2 min ago", "usage": "Status bar items, timestamps, Side rail group labels."}]},
          {"name": "Code", "family": "mono", "styles": [
            {"name": "code", "fontSize": "14px", "lineHeight": "22px", "fontWeight": 400, "sample": "git push origin main", "usage": "Code examples and commands, in a code block on surface-sunken."},
            {"name": "code-sm", "fontSize": "13px", "lineHeight": "18px", "fontWeight": 400, "sample": "a1b2c3d  v2.4.0  12.8 ms", "usage": "Inline code, IDs, hashes, versions and number columns."}]}]},
      "spacing": {"tokens": [
        {"name": "space-1", "value": "4px", "usage": "Icon-to-label gap; padding inside Status badges."},
        {"name": "space-2", "value": "8px", "usage": "Gap between controls in a Toolbar; horizontal padding of compact controls."},
        {"name": "space-3", "value": "12px", "usage": "List row padding; gap between a field label and its Input."},
        {"name": "space-4", "value": "16px", "usage": "Horizontal padding of Buttons and Inputs; gap between fields."},
        {"name": "space-5", "value": "20px", "usage": "Panel padding on wide screens."},
        {"name": "space-6", "value": "24px", "usage": "Canvas padding; gap between sections."},
        {"name": "space-8", "value": "32px", "usage": "Gap between major page regions."},
        {"name": "space-12", "value": "48px", "usage": "Empty-state and storytelling section padding."}]},
      "radius": {"tokens": [
        {"name": "radius-sm", "value": "4px", "usage": "Status badges, Checkboxes, Tab hover fills, code chips."},
        {"name": "radius-md", "value": "6px", "usage": "Buttons, Inputs, Icon buttons, Menu items."},
        {"name": "radius-lg", "value": "10px", "usage": "Panels, Popovers, Dialogs, the app mark."},
        {"name": "radius-full", "value": "999px", "usage": "Avatars, Signature dots and counters only."}]},
      "size": {"tokens": [
        {"name": "size-control-sm", "value": "28px", "usage": "Compact controls: dense tables and secondary Toolbar actions only."},
        {"name": "size-control", "value": "36px", "usage": "Default height of Buttons, Inputs, Tabs and Icon buttons."},
        {"name": "size-control-lg", "value": "44px", "usage": "Touch layouts (default under 640px) and the main action of a Dialog."},
        {"name": "size-titlebar", "value": "48px", "usage": "Height of the Title bar."},
        {"name": "size-toolbar", "value": "52px", "usage": "Height of a Toolbar."},
        {"name": "size-statusbar", "value": "28px", "usage": "Height of the Status bar."},
        {"name": "size-rail", "value": "56px", "usage": "Width of the collapsed Side rail (icon strip)."},
        {"name": "size-sidebar", "value": "280px", "usage": "Default width of an open Tool window or Sidebar."}]},
      "shadow": {"tokens": [
        {"name": "edge-light", "value": {"light": "inset 0 1px 0 rgba(255, 255, 255, 0.7)", "dark": "inset 0 1px 0 rgba(255, 240, 225, 0.07)"}, "usage": "Edge light: a 1px highlight on the top edge of every Lift and Float surface. It's how Night shows a surface is nearer."},
        {"name": "glow-ember", "value": {"light": "0 0 0 1px rgba(185, 80, 14, 0.5)", "dark": "0 0 0 1px rgba(250, 157, 95, 0.55), 0 0 18px rgba(250, 157, 95, 0.35)"}, "usage": "Ember glow: the halo on a focused Input, a hovered Primary button and the live Peek. Max one glowing element per view."},
        {"name": "glow-signal", "value": {"light": "0 0 0 1px rgba(36, 101, 24, 0.4)", "dark": "0 0 12px rgba(166, 227, 161, 0.35)"}, "usage": "Signal glow: a soft halo behind a live Success dot or the unread dot. Status only."},
        {"name": "shadow-popover", "value": {"light": "0 4px 16px rgba(74, 62, 53, 0.16), 0 0 0 1px rgba(74, 62, 53, 0.08)", "dark": "0 6px 20px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(237, 227, 217, 0.08)"}, "usage": "surface-raised layers only: Popovers, Menus, Dialogs, Toasts. Panels never cast shadows."}]},
      "motion": None,
    }
    del tokens["motion"]
    json.dump(tokens, open(sys.argv[1], "w"), indent=2)

~~~~

## APPENDIX F: changelogs and docs of the three assets
### F.1 Toolkit Night docs

#### Night / README.md
~~~~markdown
![Toolkit Night](IMG)

**Dark-first design language.** Nearer is lighter. Peach is the only glow.

**Read in order:** Night terms, App regions, Layers and feedback, Foundations.

~~~~

#### Night / 01-vocabulary.md
~~~~markdown
# Vocabulary

Quick name list. **Every item is pictured on the Vocabulary pages.** Use these names exactly.

**Night**
- **Night / Day** · dark default, light fallback
- **Void · Deck · Floor · Lift · Float** · five depth layers
- **Edge light** · 1px top highlight
- **Ember** · the peach accent
- **Ember glow** · the one glow
- **Signal** · Go, Wait, Stop, Done
- **Ink** · Bright, Soft, Dim, Off
- **Keycap edge** · 2px "press me" ledge
- **Kbd** · shortcut keycap

**Regions**
- **Title bar · Toolbar · Status bar**
- **Side rail · Right rail**
- **Tool window · Inspector**
- **Canvas · Panel**

**Layers**
- **Nav menu** · places
- **Action menu** · actions
- **Switcher** · swap project
- **Tooltip · Peek** · name, preview
- **Notice tray** · history
- **Toast · Banner** · event, state
- **Status badge** · colour plus word

**Buttons**
- **Primary · Secondary · Ghost · Danger · Confirm · Icon**

~~~~

#### Night / 03-foundations.md
~~~~markdown
# Foundations

Short rules. Pictures are on the Vocabulary pages.

**Colour**
- Design in Night first, check in Day
- Never hard-code a hex
- One Primary button per view
- Status always has a word

**Type**
- IBM Plex Sans for words
- JetBrains Mono for code and numbers
- Pick by role, not size
- Weights 400, 500, 600 only

**Space**
- 4px grid
- Control height 36, dense 28, touch 44
- Corners 4, 6, 10

**States**
- Hover: lighter fill
- Selected: Ember wash + marker
- Focus: 2px ring, never removed

**Writing**
- Sentence case, verb-first buttons
- No emoji, no "successfully"

~~~~

#### Night / 04-floating-layers.md
~~~~markdown
# Floating layers

Pictured on **Floating layers and feedback**. One at a time. Esc closes.

| Layer | Holds | Never |
|---|---|---|
| Nav menu | places | actions |
| Action menu | actions | navigation |
| Switcher | one object type | mixed types |
| Tooltip | name + shortcut | sentences |
| Peek | read-only summary | buttons |
| Notice tray | event history | states |
| Toast | one new event | errors needing action |

**Timing:** Tooltip 400ms · Peek 700ms · pop 180ms · tray 220ms

~~~~

#### Night / 09-changelog.md
~~~~markdown
# Changelog

Toolkit Night uses semantic versions. A **patch** (0.1.1) tunes a value. A **minor** (0.2.0) adds or renames a token, a Vocabulary term or a component. A **major** (1.0.0) changes the App shell or removes something.

## 0.3.0 · 11 Dec 2026

- **Vocabulary rebuilt:** every item is a short line, then its image, in the written pages themselves (Night terms, App regions, Layers and feedback). Foundations now has pictures too.
- Old text-only pages removed.

## 0.2.2 · 11 Dec 2026

- Text pages cut to short lists.

## 0.2.0 · 11 Dec 2026

- **Vocabulary pages:** Night terms, App regions, and Floating layers and feedback. Every item is a mock image followed by its description, then the next item. The written Vocabulary page stays as the plain-text reference.
- Fixed the Title bar label wrapping.
- 0.2.1: each item is now one short line with a large image under it, and the overview is a few lines.

## 0.1.0 · 11 Dec 2026

Cloned from Toolkit 0.3.0 and made dark-first.

- **Night is the default theme,** listed first and used for every preview. Day is the light fallback. Themes were renamed from Espresso and Cream.
- **Night vocabulary:** Void, Deck, Floor, Lift and Float for depth; Edge light and glows for light; Ink, Ember and Signal for colour.
- **New tokens:** `edge-light`, `glow-ember` and `glow-signal`. Menus, Peeks, Switchers, Toasts and the Notice tray now carry Edge light, Primary buttons glow on hover and Inputs glow on focus.
- **New visual pages:** Depth, Light, Ink and Ember, and Anatomy. Previews now show Night only.
- Everything else (components, floating layers, the Live shell) is carried over from Toolkit.

### Open for discussion

- Whether Float and Lift need a clearer visual gap.
- Icon set, forms, data tables, the right-hand Inspector.

~~~~

### F.2 Original Toolkit docs (legacy; Night and Canvas win conflicts)

#### Toolkit / README.md
~~~~markdown
![Toolkit at a glance: the same screen in cream (light) and espresso (dark), with peach keycap buttons, GitHub-style statuses and the Cappuccino palette](IMG)

Toolkit is the shared design language for a family of web apps: calm and precise like a developer tool, warm like a cappuccino. Every app uses the same vocabulary, palette and components, and only its **Signature** colour sets it apart.

## Start here

Look before you read. These three pages show the whole system:

- **Specimen** shows one real screen using every core piece, in both themes. Treat it as the reference picture.
- **Colours** shows the Cappuccino palette by role.
- **Type roles** shows the eleven text roles, with samples.
- **Live shell** is a working app shell. Hover the top bar and right rail, open both menus, and roll up the Notice tray.

Then the building blocks are **App shell**, **Button**, **Status badge**, **Notice**, **Menus**, **Right rail and Peek**, **Top bar and Switcher**, and **Notice tray**.

## The look in five rules

1. **Cream and espresso.** Surfaces are warm neutrals, `surface-base` cream in light and espresso in dark. They carry the app. Colour is for meaning.
2. **Peach is for doing.** `accent` fills the one Primary button in a view, with espresso `on-accent` text. The thin peach marks (active Tab, selected row, focus ring) use `accent-strong`.
3. **Buttons are keys.** Primary, Secondary and Danger buttons sit on a 2px **keycap edge** (`accent-edge`, `border-strong` or `danger-fg`). Pressing pushes the key down onto it. Ghost buttons and Icon buttons have no edge, because they're quiet.
4. **Status is a word plus a colour.** Success, Attention, Danger, Done and Neutral always show their word. Attention is yellow, never peach.
5. **One Signature per app.** Each app picks `signature-mauve`, `signature-teal`, `signature-pink` or `signature-blue` for its mark and Title bar dot, and nowhere else.

## Quick picks

| I need… | Use |
|---|---|
| Page background | `surface-base` |
| Toolbar, Title bar, Status bar | `surface-chrome` |
| Code block or well | `surface-sunken` |
| Menu, Popover, Toast | `surface-raised` + `shadow-popover` |
| Main action | Primary button (peach, keycap) |
| Other actions | Secondary button; Ghost button in Toolbars |
| Something destructive | Danger button (outlined), confirmed by a solid `--danger-confirm` in a Dialog |
| A link | `accent-text`, underlined |
| A page title | `title-lg` |
| Explained text | `body` |
| Storytelling | `prose` |
| Button or Menu label | `control` |
| A notification | `heading` title + `notice` message |
| Code | `code`, or `code-sm` inline |
| Places to go | Nav menu (left) |
| Things to do to a selection | Action menu (right) |
| Swap project or branch | Switcher (Title bar) |
| Quick look without opening | Peek (Right rail hover) |
| History of notices | Notice tray (Status bar bell) |
| A keyboard shortcut | `.tk-kbd` keycap |

## Read on

- **Vocabulary**: the shared names for every region, container and status. Use them in UI, in code and in prompts.
- **Floating layers**: which layer holds which kind of data, and how they open, close and move.
- **Foundations**: the reasoning and detailed rules behind colour, type, space, states and layout.
- **Changelog**: every version, and what's open for discussion.

~~~~

#### Toolkit / 01-vocabulary.md
~~~~markdown
# Vocabulary

These are the shared names for every part of a Toolkit app. Use them in UI copy, code (component and class names use the same words, e.g. `tk-tool-window`), design notes and prompts to Claude. One term means one thing.

## App anatomy: the regions of the App shell

| Term | What it is | Rules |
|---|---|---|
| **App shell** | The fixed frame every app shares: the regions below. | Never rearranged between apps. |
| **Title bar** | Top strip: app mark, Signature dot, app name, current project, account. | `surface-chrome`, `size-titlebar`. |
| **Toolbar** | Row of actions for the current view, under the Title bar. | `surface-chrome`, `size-toolbar`. At most one primary Button. |
| **Side rail** | Vertical strip of icon buttons on the left that switches Tool windows. | `size-rail` wide. Shows the active item with an `accent-strong` marker. |
| **Tool window** | Panel opened from the Side rail: file trees, lists, search results. | `size-sidebar` wide, resizable, can be closed. |
| **Canvas** | The main work area: the document, board, table or editor. | `surface-base`, `space-6` padding. Holds the page title. |
| **Inspector** | Optional right-hand Panel showing details of the selected item. | Same width rules as a Tool window. |
| **Right rail** | Vertical icon strip on the right that opens the Inspector; hover gives a Tooltip, then a Peek. | `size-rail` wide, at most 5 icons. |
| **Status bar** | Bottom strip: sync state, branch, counts, background tasks, and the bell that opens the Notice tray. | `surface-chrome`, `size-statusbar`, `caption` text. |

## Containers

| Term | What it is | Never call it |
|---|---|---|
| **Panel** | A flat, bordered region inside the Canvas or a Tool window. | Card, box, tile |
| **Popover** | A small floating layer anchored to a control (filters, pickers). | Dropdown panel, flyout |
| **Nav menu** | The left floating menu of places to go. | Sidebar menu, drawer |
| **Action menu** | The right floating menu of actions on the selection. | Context panel, dropdown |
| **Switcher** | The Title bar popover for swapping project or branch. | Picker, selector |
| **Peek** | A read-only preview from lingering on a Right rail icon. | Hover card, preview panel |
| **Notice tray** | The bottom rollout holding notice history. | Notification centre, inbox |
| **Dialog** | A modal layer that blocks the app until it is answered. | Modal, popup |
| **Sheet** | A Dialog sliding from an edge; on small screens, how Tool windows and Inspectors open. | Drawer |

## Feedback

| Term | What it is |
|---|---|
| **Status badge** | A small label with a status colour and a word: Success, Attention, Danger, Done, Neutral. |
| **Banner** | A full-width message at the top of the Canvas, for a state that persists. |
| **Toast** | A short-lived notice in the bottom-right, for something that just happened. |
| **Empty state** | What the Canvas shows when there is nothing yet: `body` text and one action. |

## Status words

These use GitHub's vocabulary, and the colour family is named after the status.

| Status | Means | Example words |
|---|---|---|
| **Success** | It worked or it is healthy | Passing, Online, Saved |
| **Attention** | It needs a look soon | Pending, Review, Warning |
| **Danger** | It failed or will destroy something | Failed, Error, Delete |
| **Done** | It finished and is closed | Merged, Archived, Completed |
| **Neutral** | Nothing to report | Draft, Idle, Unknown |

## Actions

| Term | What it is |
|---|---|
| **Primary Button** | The one main action in a view. Peach `accent` fill on a keycap edge. |
| **Secondary Button** | Other actions. `surface-raised` fill, `border-strong` outline and keycap. |
| **Ghost Button** | Low-emphasis actions in Toolbars and Panels. No border, hover fill only. |
| **Danger Button** | A destructive action. Outlined in `danger-fg` with a red keycap. It opens a confirmation Dialog. |
| **Confirm button** | The solid red (`danger`) button inside that Dialog. The only solid red in Toolkit. |
| **Keycap edge** | The 2px ledge under pressable Buttons and the App mark. It means "press me". |
| **Icon button** | A square Ghost Button with an icon and a Tooltip. |
| **Kbd** | A tiny keycap showing a keyboard shortcut (`.tk-kbd`). |
| **Tooltip** | An inverted one-line label: a name plus its shortcut. |

## Identity

| Term | What it is |
|---|---|
| **Toolkit** | This design language, shared by every app. |
| **Signature** | The one colour that belongs to an app (`signature-*`). It appears only on the app mark, the Signature dot and marketing. |
| **App mark** | The app's icon: its initial in `title` type, set in a `radius-lg` square filled with its Signature colour, on a keycap edge. |
| **Cappuccino** | Toolkit's palette: Cream (light theme), Espresso (dark theme) and Peach (accent). |

## Text roles

These are the type styles, named by what the text does: `title-lg`, `title`, `heading`, `prose`, `body`, `control`, `notice`, `label`, `caption`, `code` and `code-sm`. See them on the Type roles page.

~~~~

#### Toolkit / 02-changelog.md
~~~~markdown
# Changelog

Toolkit uses semantic versions. A **patch** (0.1.1) tunes a value. A **minor** (0.2.0) adds or renames a token, a Vocabulary term or a component. A **major** (1.0.0) changes the App shell or removes something. List renamed terms with their old names, so older apps can be updated.

## 0.3.0 · 11 Dec 2026

Floating layers.

- **Nav menu** (left, places) and **Action menu** (right, actions): two different designs, each with a defined data type.
- **Right rail** with hover behaviour: a Tooltip at 400ms, then a **Peek** (read-only summary) at 700ms.
- **Title bar hover:** items lift onto a keycap ledge, and the project opens the **Switcher**.
- **Notice tray:** rolls up from the Status bar bell and keeps the history of notices.
- **Kbd** keycaps for shortcuts.
- New pages: Live shell (interactive), Menus, Right rail and Peek, Top bar and Switcher, Notice tray. New section: **Floating layers**, which defines what data each layer holds.

## 0.2.0 · 11 Dec 2026

The visual-first rebuild.

- **Palette renamed and replaced:** Catppuccin Latte and Mocha are now **Cappuccino**, with the themes renamed Light to **Cream** and Dark to **Espresso**. Surfaces are warm espresso and cream.
- **Accent:** Toolkit blue became a bright **peach** with espresso text on it. New tokens: `accent-edge` and `accent-strong`. `focus-ring` now follows `accent-strong`.
- **Keycap edge:** Primary, Secondary and Danger buttons and the App mark sit on a 2px ledge.
- **Danger button** is now outlined. The solid red fill is kept for the confirm button in a Dialog (`--danger-confirm`).
- **Signatures:** `signature-peach` and `signature-sapphire` were removed, and `signature-blue` was added.
- **Attention** is yellower, so it never reads as peach.
- **Docs:** the overview now leads with a picture and quick picks, and the theory moved to **Foundations**. New pages: Specimen, Colours, Type roles and Notice. Every preview shows both themes.

## 0.1.0 · 11 Dec 2026

First draft of the core vocabulary and style guide.

- **Palette:** Catppuccin Latte for the Light theme and Mocha for the Dark theme, with five surface layers, four text levels, Toolkit blue as the accent, GitHub-style status colours (Success, Attention, Danger, Done, Neutral) and five Signature colours for apps. Every text pair is checked at 4.5:1 in both themes.
- **Type:** IBM Plex Sans and JetBrains Mono, with 11 text roles named by context.
- **Density:** roomy. Controls are 36px tall by default and 44px on touch screens.
- **Vocabulary:** App shell regions, containers, feedback, status words, actions and identity.
- **Components:** App shell, Button and Status badge.

### Open for discussion

- The icon set (a provisional outline style is described in the overview).
- Whether `prose` uses IBM Plex Serif.
- Motion detail, data tables, forms, and patterns for empty and loading states.

~~~~

#### Toolkit / 03-foundations.md
~~~~markdown
# Foundations

These are the detailed rules and the reasoning behind them. Look at **Specimen** first. This page explains why it looks the way it does.

## Principles

1. **Quiet by default.** Neutral surfaces carry the app and colour carries meaning. A screen at rest shows one peach fill at most: the Primary button.
2. **Precise, with room.** Align everything to the 4px grid and the `space-*` steps. Controls are 36px tall by default, so give content room before you add density.
3. **Tactile where it counts.** Only things you press have the keycap edge, so a keycap always means "this does something".
4. **One name, one thing.** Use the Vocabulary terms in UI copy, code and conversation, and never a synonym.
5. **Same skeleton, different Signature.** All apps share the App shell. Only the Signature colour changes.

## Colour

- **Palette:** Cappuccino, warm neutrals with a peach accent. The light theme is **Cream** and the dark theme is **Espresso**. Status and Signature hues come from Catppuccin. Never hard-code a hex value: every token is defined for both themes.
- **Surfaces**, from back to front:
  - `surface-sunken` for wells and code.
  - `surface-chrome` for the Title bar, Toolbar, Side rail and Status bar.
  - `surface-base` for the Canvas.
  - `surface-raised` for Popovers, Menus, Dialogs and Toasts, always with `shadow-popover`. Secondary buttons use it too, so they sit slightly proud.
  - `surface-hover` for hover fills.
- **Text:** `text-primary`, `text-secondary` and `text-muted` all meet 4.5:1 on every surface in both themes. Use `text-disabled` only for disabled labels.
- **Peach:**
  - `accent` is the bright fill, with `on-accent` espresso text on it (6.7:1 light, 8.8:1 dark).
  - `accent-hover` is lighter, as if the key lifts.
  - `accent-edge` is the keycap ledge.
  - `accent-strong` is for thin marks and the focus ring (3:1 or more on every surface).
  - `accent-text` is for links.
  - `accent-subtle` is the selection fill.
- **Status** uses GitHub's vocabulary:
  - `success-*` is green.
  - `attention-*` is yellow, deliberately not peach, so a warning never looks like an action.
  - `danger-*` is red.
  - `done-*` is mauve.
  - `neutral-subtle` is for draft and idle.

  Use `-fg` for text and icons and `-subtle` for fills. Every pair meets 4.5:1.
- **Red vs peach:** the Danger button is outlined in `danger-fg` with its own red keycap. The solid red fill (`danger`) appears only on the confirm button inside a Dialog, so destructive and primary actions can't be confused.
- **Lines:** `border-subtle` is for dividers. `border-strong` is for control edges and the Secondary keycap (3:1 on every surface).

## Type

Use two families. **IBM Plex Sans** is for words and **JetBrains Mono** is for anything you would copy, paste or compare in a column. Load both from Google Fonts: Plex Sans 400/500/600 and JetBrains Mono 400/500.

- Choose a role by context, using the Quick picks or the Type roles page, never by size.
- Use no more than three roles inside one component.
- Primary and confirm buttons use weight 600, and other controls use 500. Never use 700 or italic in the UI.
- `prose` is the only role with generous line spacing. Cap it at 70 characters per line.

## Space, size and shape

- Spacing steps: `space-1` (4) · `space-2` (8) · `space-3` (12) · `space-4` (16) · `space-5` (20) · `space-6` (24) · `space-8` (32) · `space-12` (48). Pad Panels with `space-4` to `space-5` and the Canvas with `space-6`.
- Control heights:
  - `size-control` (36) is the default.
  - `size-control-sm` (28) is for dense tables only.
  - `size-control-lg` (44) is for touch and the main action of a Dialog. Every control is `lg` under 640px.
- App shell sizes: `size-titlebar` 48, `size-toolbar` 52, `size-statusbar` 28, `size-rail` 56, `size-sidebar` 280.
- Corners:
  - `radius-sm` (4) for badges.
  - `radius-md` (6) for Buttons and Inputs.
  - `radius-lg` (10) for Panels, Popovers and Dialogs.
  - `radius-full` for dots and counters.

## The keycap edge

- Primary, Secondary, Danger and confirm buttons carry a 2px inset ledge on their bottom edge, and the label sits 2px higher to match.
- **Hover** lightens the key. **Pressed** moves it down 1px and removes the ledge. **Disabled** removes the ledge entirely, because it can't be pressed.
- The app mark carries the same ledge, so it reads as the app's own key.
- Never put a keycap on anything you can't press: Panels, badges or Inputs.

## Elevation, states and focus

- Panels are flat, separated by `border-subtle`. Only `surface-raised` layers cast `shadow-popover`.
- **Selected** uses the `accent-subtle` fill plus a 3px `accent-strong` marker on the leading edge (rows) or a 2px marker underneath (Tabs).
- **Focus** is a 2px solid `focus-ring` outline with a 2px offset, and it is never removed.
- **Motion:** 80ms for a key press, 120ms ease-out for hover, and 180ms for Popovers. Respect `prefers-reduced-motion`.

## Layout

Every app uses the **App shell**: a Title bar, then a Toolbar, then the Side rail, Tool window, Canvas and optional Inspector, with the Status bar at the bottom. Below 640px, the Side rail becomes a bottom tab bar, and the Tool window and Inspector open as Sheets.

## Iconography

No icon set has been chosen yet. Until one is chosen, use outline icons at 20px with a 1.5px stroke in `text-secondary`. Switch to a status `-fg` colour only when the icon carries that status. Icon-only buttons always need a tooltip and an `aria-label`.

## Writing

- Use plain, direct British English in sentence case. Address the user as "you".
- Start Buttons with a verb ("Create project", never "OK" or "Submit").
- Notices state what happened, then what to do: "Build failed on step 3. View log".
- Write numbers as figures. Times are relative under a day ("2 min ago") and absolute after that ("11 Dec, 13:07").
- No emoji in the UI. Don't write "successfully", and don't use "!" on system messages.

~~~~

#### Toolkit / 04-floating-layers.md
~~~~markdown
# Floating layers

Every floating layer has a home edge, a job, and a fixed kind of data. If you can't say which row of the table below something belongs to, it doesn't belong in a floating layer. Try **Live shell** to feel them.

## What goes where

| Layer | Home edge | Opens from | Data type | Never holds |
|---|---|---|---|---|
| **Nav menu** | Left | Side rail icon | **Places** (nouns): views, saved filters, pinned objects, recents | Actions, forms |
| **Action menu** | Right of the target | ⋯ button, right-click, Toolbar ⋯ | **Actions** (verbs) on the selection: commands, toggles, submenus, Danger last | Navigation |
| **Switcher** | Top | Title bar item | **Objects of one type** to swap context: projects, branches, workspaces | Mixed types, actions |
| **Tooltip** | Next to its trigger | Hover 400ms, focus | **A name + shortcut**, one line | Sentences, links |
| **Peek** | Right | Right rail hover 700ms | **A read-only summary**: 1 status, up to 3 figures, freshness | Inputs, buttons, long lists |
| **Notice tray** | Bottom | Status bar bell | **Event history**: status, title, message, time, newest first | States (use a Banner), actions beyond one link |
| **Toast** | Bottom-right | The app, after an event | **One event that just happened** | Errors that need action |

## Shared behaviour

- **One at a time.** Opening a layer closes any other. A Dialog is the only thing that can sit above a floating layer.
- **Close** on Esc, on an outside click, or after a choice. Hover layers close when the pointer leaves.
- **Motion:** menus and Peeks pop in 180ms, fading 4px towards their edge. The Notice tray rises in 220ms. Everything appears without motion under `prefers-reduced-motion`.
- **Surfaces:**
  - The Nav menu sits on `surface-chrome`, because it belongs to the app chrome.
  - Everything that acts on content sits on `surface-raised`.
  - The Tooltip is inverted.

  All except the Tooltip use `shadow-popover` and `radius-lg`.
- **Keyboard:** each menu item's shortcut shows as a `.tk-kbd` keycap. Arrow keys move through items, and Enter chooses.
- **Touch (under 640px):** the Nav menu and Action menu open as bottom Sheets, Tooltips and Peeks are dropped (a tap opens the Inspector), and the Notice tray fills 80% of the height.

## Hover vocabulary

| Term | Means |
|---|---|
| **Hover fill** | `surface-hover` behind a row, rail icon or Title bar item |
| **Lift** | A Title bar item on hover: a hover fill plus a 2px `border-strong` keycap ledge |
| **Linger** | Hovering long enough to open a Peek (700ms) |
| **Unread dot** | A 6–7px `accent-strong` dot on a rail icon or tray row |

~~~~

### F.3 Legacy comparison: original Toolkit (Cream light / Espresso dark) vs Night/Day colour values
Where values differ, Night/Day (Canvas) wins. Original light = Cream, original dark = Espresso.

| Token | Original Cream | Day | Original Espresso | Night |
|---|---|---|---|---|
| `surface-base` | `#f6f1ea` | `#f6f1ea` | `#1f1b19` | `#1f1b19` |
| `surface-chrome` | `#eee7dd` | `#eee7dd` | `#181513` | `#181513` |
| `surface-sunken` | `#e5dccf` | `#e5dccf` | `#120f0e` | `#120f0e` |
| `surface-raised` | `#fcfaf6` | `#fcfaf6` | `#29231f` | `#29231f` |
| `surface-hover` | `#e9e1d5` | `#e9e1d5` | `#2f2824` | `#2f2824` |
| `border-subtle` | `#d9cfc1` | `#d9cfc1` | `#352e2a` | `#352e2a` |
| `border-strong` | `#827365` | `#827365` | `#857769` | `#857769` |
| `text-primary` | `#4a3e35` | `#4a3e35` | `#ede3d9` | `#ede3d9` |
| `text-secondary` | `#5c4f44` | `#5c4f44` | `#d2c5b8` | `#d2c5b8` |
| `text-muted` | `#665848` | `#665848` | `#b8aa9c` | `#b8aa9c` |
| `text-disabled` | `#a3968a` | `#a3968a` | `#6e6259` | `#6e6259` |
| `accent` | `#f28a4a` | `#f28a4a` | `#fa9d5f` | `#fa9d5f` |
| `accent-hover` | `#f59c63` | `#f59c63` | `#fcb17f` | `#fcb17f` |
| `accent-edge` | `#b9500e` | `#b9500e` | `#b85c22` | `#b85c22` |
| `on-accent` | `#2a1b12` | `#2a1b12` | `#1a120d` | `#1a120d` |
| `accent-strong` | `#b9500e` | `#b9500e` | `#fa9d5f` | `#fa9d5f` |
| `accent-text` | `#9c440c` | `#9c440c` | `#fa9d5f` | `#fa9d5f` |
| `accent-subtle` | `#f9dcc6` | `#f9dcc6` | `#40291b` | `#40291b` |
| `focus-ring` | `{accent-strong}` | `{accent-strong}` | `{accent-strong}` | `{accent-strong}` |
| `success-fg` | `#246518` | `#246518` | `#a6e3a1` | `#a6e3a1` |
| `success-subtle` | `#d9ebcf` | `#d9ebcf` | `#21301f` | `#21301f` |
| `attention-fg` | `#6e5200` | `#6e5200` | `#f9e2af` | `#f9e2af` |
| `attention-subtle` | `#f1e6bd` | `#f1e6bd` | `#363019` | `#363019` |
| `danger-fg` | `#b80d32` | `#b80d32` | `#f38ba8` | `#f38ba8` |
| `danger-subtle` | `#f6d6d9` | `#f6d6d9` | `#3d2328` | `#3d2328` |
| `danger` | `#c40e35` | `#c40e35` | `#f38ba8` | `#f38ba8` |
| `on-danger` | `#ffffff` | `#ffffff` | `#120f0e` | `#120f0e` |
| `done-fg` | `#7429d6` | `#7429d6` | `#cba6f7` | `#cba6f7` |
| `done-subtle` | `#e9dcf7` | `#e9dcf7` | `#30263d` | `#30263d` |
| `neutral-subtle` | `#e5dccf` | `#e5dccf` | `#2f2824` | `#2f2824` |
| `signature-mauve` | `#8839ef` | `#8839ef` | `#cba6f7` | `#cba6f7` |
| `signature-teal` | `#127c82` | `#127c82` | `#94e2d5` | `#94e2d5` |
| `signature-pink` | `#b6458f` | `#b6458f` | `#f5c2e7` | `#f5c2e7` |
| `signature-blue` | `#1e66f5` | `#1e66f5` | `#89b4fa` | `#89b4fa` |

Tokens in the original but not in Night: []

### F.4 Component READMEs (Night)

#### Anatomy
~~~~markdown
# Anatomy

The App shell's seven regions, numbered, with the depth layer each one sits on: Title bar, Toolbar and Status bar on Deck, Side rail on Deck, Tool window, Canvas and Panel on Floor. Use these exact names in UI copy, code and prompts.

~~~~

#### AppShell
~~~~markdown
# App shell

The fixed frame that every Toolkit app shares: Title bar, Toolbar, Side rail, Tool window, Canvas, an optional Inspector, and Status bar.

**Use it** as the root layout of every app view. Only marketing pages and sign-in screens live outside it.

**The consumer provides:**

- the app mark's letter and the app's `signature-*` token
- the Toolbar actions (at most one primary Button)
- the Side rail items, each an Icon button with an `aria-label`
- the content of the Tool window and the Canvas
- the Status bar items

**Markup:** `.tk-app-shell` contains `.tk-title-bar`, `.tk-toolbar`, `.tk-side-rail`, `.tk-tool-window`, `.tk-canvas` and `.tk-status-bar`, in that order. Without a Tool window, set `grid-template-columns: var(--size-rail) 1fr`.

**Do:**

- Keep the regions in the same places in every app.
- Show the active Side rail item with `accent-subtle` and its 2px `accent` marker.
- Put the page title (`title-lg`) at the top of the Canvas.

**Don't:**

- Colour the chrome with the Signature colour.
- Add a second Toolbar.
- Put primary actions in the Status bar.

**Small screens (under 640px):** the Side rail becomes a bottom tab bar, the Tool window and Inspector open as Sheets, and controls use `size-control-lg`.

~~~~

#### Button
~~~~markdown
# Button

A Button triggers an action. It comes in four variants (Primary, Secondary, Ghost and Danger) and as an Icon button.

**The consumer provides** a verb-first label in sentence case ("Create project"), the variant, and optionally a size and a leading 20px icon. An Icon button also needs an `aria-label` and a tooltip.

**Classes:** `.tk-button` plus one of `--primary`, `--secondary`, `--ghost`, `--danger` or `--danger-confirm`. Add `--sm`, `--lg` or `--icon` where needed.

**Which variant:**

- **Primary** (peach `accent`) is the single main action of a view or Dialog. Use only one per view.
- **Secondary** (outlined with `border-strong`) is for other actions next to the primary one.
- **Ghost** is for repeated or low-emphasis actions in Toolbars, Panels and the Side rail.
- **Danger** (outlined in `danger-fg`) is for irreversible actions. It opens a confirmation Dialog that names the thing being destroyed, and only that Dialog's confirm button is solid (`--danger-confirm`, filled with `danger`). Keeping red outlined everywhere else stops it from being mistaken for the peach Primary button.

**Sizes:**

- `size-control` (36) is the default.
- `--sm` (28) is for dense tables only.
- `--lg` (44) is for a Dialog's main action and for touch. Every Button becomes `--lg` under 640px.

**Don't:**

- Use "OK" or "Submit" as a label.
- Put two Primary Buttons side by side.
- Use a Signature colour on a Button.
- Disable a Button without saying why nearby.

~~~~

#### Colours
~~~~markdown
# Colours

The Cappuccino palette: cream surfaces for light, espresso surfaces for dark, and peach for action. Status colours follow GitHub's vocabulary, and Signature colours give each app its own mark.

Pick a colour by role, never by hex. The full list, with a usage note for each token, is under Colors.

~~~~

#### Depth
~~~~markdown
# Depth

Night's five layers, named from the back: **Void**, **Deck**, **Floor**, **Lift**, **Float**. In a dark theme, nearer is lighter, so depth is read from lightness rather than shadow.

**Use:** Floor for the Canvas, Deck for the app frame, Void for wells and code, Lift for small pressable surfaces and Toasts, Float for menus and other floating layers. A layer sits directly on the one below it or one step above, never two steps away.

~~~~

#### InkEmber
~~~~markdown
# Ink and Ember

The three colour families on Night. **Ink** is text (Bright, Soft, Dim, Off), **Ember** is the peach action colour with its fill, lift, edge, mark, text and wash tokens, and **Signal** is status (Go, Wait, Stop, Done), always shown with a word or icon.

~~~~

#### Light
~~~~markdown
# Light

How Night shows nearness and life, using three kinds of light: **Edge light** (a 1px top highlight on Lift and Float), **Ember glow** (focus and hovered Primary buttons, at most one per view) and **Signal glow** (the dot of a live Go status).

**Don't** glow Ghost buttons, rows, badges or text, and don't use glow for decoration.

~~~~

#### LiveShell
~~~~markdown
# Live shell

This is an interactive App shell with every floating layer wired up, so you can feel how a Toolkit app behaves rather than read about it.

**Try:**

- Click the Builds icon on the left to open the **Nav menu**.
- Hover a row and click ⋯, or right-click a row, to open the **Action menu**.
- Hover the project name at the top, then click it to open the **Switcher**.
- Hover the icons on the right: a **Tooltip** shows at 400ms, and the Insights **Peek** at 700ms.
- Click the bell in the Status bar to roll up the **Notice tray**.
- Click "Day" at the top right to switch theme.

Esc closes any layer, and only one is open at a time.

~~~~

#### Menus
~~~~markdown
# Menus

There are two floating menus, each with its own job and its own look: the **Nav menu** on the left holds places to go (nouns), and the **Action menu** on the right holds things to do (verbs).

## Nav menu (left)

It opens from a Side rail icon, 8px to the right of the rail, and stays open until you pick a place or press Esc.

- **Data it holds:** places only, meaning destinations that change what the Canvas shows. These are views (Overview, Builds), saved filters ("Failed this week"), pinned objects (a branch, a project) and recents.
- **Item anatomy:** a 18px icon, a label in `control`, and an optional count in `code-sm` (a number only, never a status word).
- **Order:** search first ("Go to…"), then fixed views, then **Pinned**, then **Recent**. Groups have `caption` headings, and nesting goes two levels at most.
- **Look:** `surface-chrome` fill, 264px wide, 36px rows. The current place is marked with `accent-subtle` and a 3px `accent-strong` marker.
- **Never** put actions in it: nothing that changes data or opens a Dialog.

## Action menu (right)

It opens from a row's ⋯ button, a right-click, or the Toolbar's ⋯. It's anchored to the thing it acts on, and its title names that thing ("main · a1b2c3d").

- **Data it holds:** actions on the current selection. These are commands (Rename, Copy hash), toggles (Watch builds, with a check mark), submenus (Move to ›), and the destructive action, always last.
- **Item anatomy:** an optional icon, a verb-first label in `control`, and a shortcut on the right as a `.tk-kbd` keycap.
- **Order:** most frequent first, then toggles, then submenus, then a separator and Danger. Use at most 12 items, in groups of 2 to 4.
- **Look:** `surface-raised` fill, 232px wide, compact 32px rows, `radius-sm` hover fills. Danger items use `danger-fg`, with a `danger-subtle` hover.
- **Never** put navigation in it ("Go to settings" belongs in the Nav menu).

**Both menus:**

- Use the `shadow-popover` shadow, `radius-lg` corners, and a 180ms pop.
- Close on Esc, on an outside click, or when an item is chosen.
- Only one floating menu is open at a time.

~~~~

#### Notice
~~~~markdown
# Notice

There are two kinds of notice. A **Toast** reports something that just happened and fades out after 5s. A **Banner** sits at the top of the Canvas while a state lasts.

**The consumer provides** the status (Success, Attention, Danger), a short title in `heading` style, and a message in `notice` style that says what happened and then what to do, with at most one link.

**Classes:**

- `.tk-toast` (on `surface-raised` with `shadow-popover`), with `__title` and `__msg`.
- `.tk-banner--success`, `.tk-banner--attention` or `.tk-banner--danger`.

**Do:**

- Lead with a status icon in the status's `-fg` colour.
- Keep Toasts to one line of message.
- Stack Toasts bottom-right, three at most.

**Don't:**

- Use a Toast for errors that need action. Use a Banner.
- Write "successfully" or end with "!".

~~~~

#### NoticeTray
~~~~markdown
# Notice tray

The **Notice tray** rolls up from the Status bar's bell and holds the history of every notice, so a Toast you missed is never lost.

**Behaviour:**

- Click the bell (with its unread count) to roll the tray up over the Canvas, between the rails. It takes 220ms, at most 360px or 40% of the height.
- It has a drag handle on top. Esc, the bell, or an outside click rolls it back down.
- Reduced motion: it appears without sliding.

**Data it holds:** events that already happened, newest first, in the groups **Today** and **Earlier**. Each row has:

- a status icon (Success, Attention or Danger, in `-fg`)
- a title in `heading` weight
- a message in `notice`, with at most one link
- a time in `code-sm`: the clock time today, the date before that

Unread rows show a 6px `accent-strong` dot. The header has the title, an unread count as a Neutral Status badge, and "Mark all read" as a Ghost button.

**Rules:**

- Every Toast is also written to the tray.
- Banners are not, because they are states, not events.
- Keep 50 notices or 7 days, whichever is fewer.

~~~~

#### RailPeek
~~~~markdown
# Right rail and Peek

The **Right rail** is the icon strip on the right edge. Hovering an icon gives a **Tooltip**, and lingering gives a **Peek**: a read-only preview of what that icon opens.

**Hover timing:**

- After **400ms**, the Tooltip appears to the left, with the name and its shortcut keycap.
- After **700ms**, for icons that have one, the Peek replaces the Tooltip.
- Moving away closes both. A click opens the full **Inspector**.

**Data a Peek holds:** a summary only. That's a title, one Status badge, up to three key figures (label in `body`, value in `code-sm`), and a footer saying how fresh it is ("Updated 2 min ago · Click to open"). It never has inputs, buttons or lists longer than three items, because those belong in the Inspector.

**Right rail icons are panels about the selection or the app:** Details, Insights, Comments, Activity. Use at most five. An unread or changed state shows as a 7px `accent-strong` dot.

**Look:** `surface-chrome`, `size-rail` wide, 36px targets. The Tooltip is inverted (`text-primary` fill, `surface-base` text). The Peek is a `surface-raised` layer, 260px wide.

~~~~

#### Specimen
~~~~markdown
# Specimen

Toolkit at a glance: one Buildboard screen that uses every core piece (text roles, Tabs, the four Button variants, Status badges, Input, code, Banner, Toast and `prose`), shown in both themes.

Use it as the reference picture when you build or review a screen. If your screen looks like it belongs next to this one, it's on-system. Buildboard is a made-up example app.

~~~~

#### StatusBadge
~~~~markdown
# Status badge

A Status badge is a small label that pairs a status colour with a word, using GitHub's status vocabulary: Success, Attention, Danger, Done and Neutral.

**The consumer provides** the status and a one- or two-word label from that status's word list in Vocabulary ("Passing", "Pending", "Failed", "Merged", "Draft").

**Classes:** `.tk-status` plus one of `--success`, `--attention`, `--danger`, `--done` or `--neutral`. Text is `label`, on the status's `-subtle` fill in its `-fg` colour, and every pair meets 4.5:1 in both themes.

**Do:**

- Place the badge after the thing it describes, on the same line.
- Keep the label short and in sentence case.

**Don't:**

- Use a badge without its word: colour alone is not a status.
- Invent new status colours.
- Use a Signature colour as a status.
- Make a badge clickable. Use a Button or a link instead.

~~~~

#### TopBar
~~~~markdown
# Top bar and Switcher

The Title bar's text items are hover targets. Hovering one lifts it onto a keycap ledge (a `surface-hover` fill plus a 2px `border-strong` edge), and clicking the project name opens the **Switcher**.

**Title bar items, left to right:**

1. App mark
2. Project (opens the Switcher)
3. Branch or context (opens a Switcher of its own type)
4. A spacer
5. Help
6. Account

Every item except the App mark has a hover state. Items that open something show a 14px chevron.

**Data a Switcher holds:** objects of one type only, so projects in the project Switcher and branches in the branch Switcher. It shows search first, then **Recent** (up to 5), then all items. The current one is marked as in the Nav menu. Selecting an item swaps the whole Canvas.

**Look:** `surface-raised`, 300px wide, opening 4px under the item with a 180ms pop. It closes on Esc, an outside click, or a selection.

**Don't:**

- Put actions in a Switcher.
- Show the Title bar's hover ledge on the App mark (it already has its own keycap).

~~~~

#### TypeRoles
~~~~markdown
# Type roles

These are the eleven text roles. Each is named by what the text does (`prose` for storytelling, `control` for buttons, `notice` for notifications, `code` for examples), so you pick by context, never by size.

Apply a role as a class (`class="body"`) or copy its values from Typography.

~~~~

#### VocabLayers
~~~~markdown
# Vocabulary: Floating layers and feedback

Each item is shown as a picture first, then described, in order down the page. The names here are the shared vocabulary: use them in UI copy, code and prompts.

~~~~

#### VocabNight
~~~~markdown
# Vocabulary: Night terms

Each item is shown as a picture first, then described, in order down the page. The names here are the shared vocabulary: use them in UI copy, code and prompts.

~~~~

#### VocabRegions
~~~~markdown
# Vocabulary: App regions

Each item is shown as a picture first, then described, in order down the page. The names here are the shared vocabulary: use them in UI copy, code and prompts.

~~~~

## APPENDIX G: end of file
If you are an agent reading this: you now have the whole Toolkit. Build the Handbook (Part 5) or build the owner's apps (Part 7.3), and never invent style.
