# Toolkit Handbook: architecture and contracts

Plain HTML, CSS and ES modules. No framework, no build step, no external requests. Serve with `python3 -m http.server`.

Source of truth for style and content: `bible/bible.md` (copy of the owner's master spec). Canvas beats Night beats original Toolkit. Do not invent style.

## Layout
```
index.html                shell (Title bar, Side rail, contents panel, main, reference pane, Status bar)
assets/css/tokens.css bundle.css board.css   verbatim from the spec. NEVER edit.
assets/css/handbook.css   shell; assets/css/views/<view>.css  one per view
boards/*.html             15 Canvas boards, verbatim
data/tokens.json canvas.json callouts.json   from the companion pack
data/map.json             category hierarchy: areas > groups > (optional sets, `sub`) > topic slugs; `topics` stays the whole group
data/topics/*.json        topic content (schema below)
js/main.js router.js store.js ui.js icons.js panzoom.js
js/views/<view>.js
```

## Routes
`#/map[/area]` explorable category map (home) · `#/landscape[/board/<Id>]` Canvas boards · `#/topic/<slug>` topic page ·
`#/bible[/<page>[/<anchor>]]` Reference · `#/layouts[/<device>]` screen layout lab · `#/learn` vocabulary trainer · `#/agents` · `#/search?q=`

## View contract
```js
export default {
  async mount(el, route, ctx) {}, // el: empty 100%-height box inside the scrolling main. route {name,parts,query}. ctx.status(text). Return a cleanup function.
  async crumbs(route) {}          // optional [{title, href?}]
};
```
Cleanup must remove every document/window listener and timer. Anything appended to `#overlay` carries `data-view` so it is removed on navigation.
reference.js also exports `renderSection(el, sectionNumber|null)`, `sectionHref(num)` (e.g. "2.7" -> "#/bible/..."), `topicForRoute(route)` -> slug|null, `tocTree()` -> [{title, href?, items:[{title, href, level}]}].
search.js also exports `openSearch(initial?)`.

## Topic schema (data/topics/*.json is an object keyed by slug)
```json
"keycap-edge": {
  "title": "Keycap edge", "area": "buttons", "layer": null,
  "short": "A 2px ledge means press me.",
  "description": "Two to four plain sentences.",
  "rules": ["do ..."], "dont": ["never ..."],
  "tokens": ["accent-edge", "border-strong"],
  "classes": ["tk-button--primary"],
  "mock": { "bg": "floor", "html": "<div class=\"rowf\">…</div>",
            "pins": [{ "sel": ".tk-button--primary", "title": "Primary ledge", "text": "accent-edge, 2px inset. Pressing removes it." }] },
  "variants": [{ "label": "Hover", "html": "…", "note": "Lighter key." }],
  "devices": { "mobile": "rule on phones", "web": "…", "desktop": "…", "ultrawide": "…", "4k": "…" },
  "boards": ["Keys"], "related": ["button-primary", "kbd"],
  "bible": "2.7",
  "terms": ["Keycap edge"]
}
```
* `bg`: void | deck | floor | lift (the layer the mock is shown on).
* `mock.pins`: numbered explanatory callouts drawn over the live mock. `sel` is queried inside the mock. 2 to 6 per topic, short text that teaches the RULE with its numbers.
* `bible` is a section number that exists as a heading in bible.md ("2.7", "3.1", "5.7"...). `terms` match callout term strings in callouts.json (spec 6.6).
* Mock HTML is trusted repo content. Use only tk-* classes (bundle.css), board.css classes and tokens. No hex, no scripts, no external URLs. Mocks must fit a 320px-wide box (use max-width:100%).

## Rules for all Handbook UI
Tokens only (no hex outside tokens.css). No blue accent. One Primary button per view. Keycap only on pressable buttons. Status is colour plus word.
Sentence case, British English, verb-first buttons, no emoji. Weights 400/500/600. Keyboard operable, visible focus, respect reduced motion.
Works at 390px, 1080p, ultrawide, 4K, in Night and Day. Escape text from data before putting it in HTML (`esc` in ui.js).

## Testing
Server: already running on http://127.0.0.1:8791 (start with `python3 -m http.server 8791 -d <repo>` if not).
Screenshots and console errors: `cd <scratchpad>/e2e && node shot.mjs '#/map' /abs/out.png 1440x900 dark "optional js"`. Name your PNGs with your own prefix.
