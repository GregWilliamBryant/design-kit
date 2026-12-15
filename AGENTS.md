# Building a web app in the Toolkit design language

You are here because someone asked you to build web UI "using the design language in this repo". This file is the entry point. Follow it, and do not invent style: **if something is not covered, ask the owner.**

Paths below are relative to this repository. You copy files out of it; you do not build your app inside it.

## 1. Read, in this order

1. This file.
2. `kit/components.md`: exact markup and behaviour for every component.
3. `kit/index.html`: a complete working App shell (desktop to phone). Start from it.
4. `kit/rules.md`: do and never lists per component. Read the entries for what you use.
5. `bible/bible.md` Part 2 (the style rules), Part 3 (vocabulary), 7.3 (agent checklist). Read other parts only when you need them. It is long; search for headings. For phone screens (list, detail with Back and Action menu, Notice tray) see 4.6 and `canvas/phones.py` in Appendix E.

Precedence when sources disagree: Canvas beats Night beats original Toolkit. `bible/bible.md` beats everything else in this repo, including `kit/rules.md` (which, for example, still says "card titles": say Panel). If the Bible contradicts itself, ask the owner. `staged/`, `js/`, `assets/css/handbook.css` and `assets/css/views/` are the Handbook (the app that displays the style), not part of your app: do not copy them.

## 2. Copy the kit

```
cp -r <this repo>/kit/. <your project>/<static folder>/
rm <your project>/<static folder>/{components.md,rules.md,tokens.json}   # reference: read them here, do not serve them
```

Put your own CSS and script in new files (for example `app.css`, `app.js`), loaded after the kit's.

| File | Purpose |
|---|---|
| `index.html` | Starter App shell. Replace the placeholder names and data. |
| `tokens.css`, `bundle.css` | The style, verbatim. **Never edit.** |
| `layout.css` | Responsive shell and the parts `bundle.css` has no class for. |
| `toolkit.js` | Theme toggle, floating layers, Sheets, Dialog, Tooltip, Peek, Toast, Notice tray, Tabs. |
| `fonts.css`, `fonts/` | Self-hosted IBM Plex Sans and JetBrains Mono. |
| `components.md`, `rules.md`, `tokens.json` | Reference; not served to users. |

Using React, Vue or another framework: still import the CSS files unchanged and produce the same class names and structure. `toolkit.js` expects static markup, so reimplement its behaviour in your framework, matching `components.md`. Your app's own CSS goes in its own file, uses tokens only and does not restyle `tk-*` classes.

## 3. Rules that are not negotiable

**Theme and colour**
- Night (`data-theme="dark"`) is the default; Day (`"light"`) is always supported. Follow `prefers-color-scheme` on the first visit only, then remember the choice.
- No hex, rgb or colour names outside `tokens.css`. Use `var(--token)`.
- No blue accent. No pure white text.
- One Primary button per view. It is the only peach fill on a resting screen.
- Status is a word plus a colour: Success green, Attention yellow (never peach), Danger red, Done mauve, Neutral.
- Pick one Signature per app (`signature-mauve`, `-teal`, `-pink` or `-blue`). It appears only on the App mark and Title bar dot. Ask the owner which.
- Solid red appears only on the Confirm button inside a Dialog.

**Type** (roles in `tokens.css`; choose by context, at most three per component)
- IBM Plex Sans for words, JetBrains Mono for code, numbers, hashes and versions.
- title-lg 28/36, title 20/28, heading 15/22, prose 17/28 (70ch), body 15/24, control 14/20, notice 14/20, label 13/18, caption 12/16, code 14/22, code-sm 13/18.
- Weights 400, 500, 600 only. No 700, no italic.

**Space and size**
- 4px grid: `space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 20, `-6` 24, `-8` 32, `-12` 48.
- Radius: 4 badges, 6 buttons and inputs, 10 Panels and layers, 999 dots only.
- Controls 36px (44px under 640px, 28px in dense tables only).
- Title bar 48, Toolbar 52, Status bar 28, Side rail and Right rail 56, Tool window 280.

**Depth, edges, motion**
- Nearer is lighter: Void (`surface-sunken`), Deck (`surface-chrome`), Floor (`surface-base`), Lift (`surface-raised`), Float (Lift + `shadow-popover` + `edge-light`). Never skip two layers when nesting.
- Keycap edge (2px ledge) on Primary, Secondary, Danger, Confirm and the App mark only. It means "press me".
- Panels are flat with `border-subtle`: no shadow, no ledge.
- At most one glowing element per view (focused Input, hovered Primary, live Peek).
- Focus is a 2px `focus-ring` outline with 2px offset, never removed.
- 80ms key press, 120ms hover, 180ms menu pop, 220ms tray rise; no motion under `prefers-reduced-motion`.
- No external requests: self-host fonts, scripts and images.

## 4. Index of parts

Use these names in code, copy and conversation. All markup is in `kit/components.md`.

| Group | Parts |
|---|---|
| App shell | Title bar, Toolbar, Side rail, Tool window, Canvas, Inspector, Right rail, Status bar, Tab bar |
| On the Canvas | Panel, Row, Table, Tabs, Code block, Empty state, Banner |
| Controls | Primary, Secondary, Ghost, Danger, Confirm and Icon button; Input; Kbd; link |
| Floating layers | Nav menu (left, places), Action menu (right, actions), Switcher (top, one object type), Popover, Tooltip (400ms), Peek (700ms), Notice tray (bell), Toast, Dialog, Sheet, Scrim |
| Small | Status badge, App mark, Signature dot |

The Inspector and Right rail are optional; the other regions are the App shell, in this order.

Layers: one open at a time (only a Dialog sits above); Esc, outside click or a choice closes.

**Never say:** card, box, tile (Panel); dropdown panel, flyout (Popover); sidebar menu (Nav menu); context panel (Action menu); picker, selector (Switcher); hover card (Peek); notification centre, inbox (Notice tray); modal, popup (Dialog); drawer (Sheet).

## 5. Devices

| Width | Layout |
|---|---|
| under 640px (touch) | Title bar 56 (mark, project, bell). Side rail becomes a 64px bottom Tab bar, four items at most. Large 44px Primary, full width. Rows 72px. The Toolbar keeps only the Primary. A detail view has Back and More in the Title bar (`components.md`). Tool window, Inspector and menus open as bottom Sheets (radius 16, 48px rows, Kbd hidden, Danger last after a divider). Right rail icons move into the Title bar. No Tooltip or Peek. Notice tray 80% height with a handle. Scrim is Void at 62%. |
| 640 to 1099px | Tool window and Inspector float over the Canvas. |
| 1080p | Full App shell. |
| Ultrawide and 4K | Add columns and panes, never bigger controls. Inspector open (440px, 480px at 4K). Tool window 300 to 320px. |

Check 390px, 1920x1080, an ultrawide and 4K, in Night and Day.

## 6. Writing

Plain British English, sentence case, address the user as "you". Buttons start with a verb ("Create project", never "OK" or "Submit"). Notices say what happened, then what to do: "Build failed on step 3. View log". Numbers as figures. Relative times under a day ("2 min ago"), absolute after ("11 Dec, 13:07"). No emoji. Never "successfully". No "!" on system messages.

## 7. Undecided: ask the owner, do not decide silently

- Which Signature colour your app uses.
- Forms beyond a single Input (multi-line text, validation, errors, select, checkbox, form layout, where a form opens), a page search field, dense data tables, loading states, empty states beyond text and one action, motion detail, charts.
- The icon set. The outline set in `kit/index.html` is provisional.
- Whether Lift and Float should look further apart.
- Whether `prose` uses a serif.
- What the phone Title bar shows in an app without projects; where Back sits on desktop.
- Whether 28px is also for secondary Toolbar actions (the Bible says both).
- Anything else the Bible does not say.

In your delivery report, list every one of these you met. Do not present a guess as part of the design.

The classes added by `kit/layout.css` (Dialog, Popover, Sheet, Table and so on) implement rules from the Bible but were not in the original component CSS. See `ADDITIONS.md`.

## Checklist

Before you deliver:

- [ ] `tokens.css` and `bundle.css` are included unchanged; Night is the default and Day works.
- [ ] The App shell is in place; under 640px it uses the Tab bar, Sheets and 44px controls.
- [ ] Only token colours. The Signature is on the App mark and Title bar dot only.
- [ ] One Primary button per view. Keycap edge only on Primary, Secondary, Danger and Confirm.
- [ ] Every status has a word. Attention is yellow.
- [ ] IBM Plex Sans for words, JetBrains Mono for code and numbers; weights 400, 500, 600; no italic.
- [ ] Each floating layer holds only its kind of data; one at a time; Esc closes.
- [ ] Destructive actions use a Danger button, then a Confirm button in a Dialog.
- [ ] Vocabulary names used; sentence case; verb-first buttons; no emoji, no "successfully".
- [ ] Keyboard operable with visible focus; reduced motion respected.
- [ ] No external requests; no console errors.
- [ ] Looked at in Night and Day, at 390px, 1920x1080, an ultrawide and 4K.
- [ ] At 390px every action is still reachable, and every view has a way back.
- [ ] `python3 <this repo>/tools/check-app.py <your app folder>` reports 0 errors.

## The checker

```
python3 <this repo>/tools/check-app.py <your app folder> [--strict]
```

It fails on hex colours outside `tokens.css`, weights above 600, italic, emoji, "successfully", banned words in class names and copy, blue accents, external requests, Icon buttons without `aria-label`, Status badges without a word and an edited `tokens.css` or `bundle.css`. It warns on more than one Primary per file, on your CSS restyling `tk-*` classes and on controls Toolkit has not designed (select, textarea, checkbox, radio), among other things. A warning needs a reason, for example two Primary buttons in separate views. Put `tk-check-ignore` in a comment on a line to skip it. Passing does not replace looking at the app.
