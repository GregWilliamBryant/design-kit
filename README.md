# Toolkit Handbook

The managed home of the Toolkit design language: a web app to explore and read it, and a kit that AI agents copy to build apps with it. Plain HTML, CSS and JavaScript, self-hosted, no build step.

## Serve

```
cd design-kit
python3 -m http.server 8000
```
Open http://127.0.0.1:8000. Opening `index.html` from disk does not work, because the app loads its content with `fetch`.

## Find your way

| Route | What is there |
|---|---|
| `#/map` | Category map (home) |
| `#/landscape` | The Canvas boards, pan and zoom |
| `#/topic/<slug>` | One topic: live picture, rules, tokens |
| `#/bible` | Reference: the written spec |
| `#/layouts` | Screen layouts from phone to 4K |
| `#/learn` | Vocabulary trainer |
| `#/agents` | How to point an agent at this repo |
| `#/search?q=` | Search |

Keys: `/` search, `B` Style Bible, `T` Night or Day, `E` Explore, `S` Both, `R` Reference. In the trainer, 1 to 4 answer and Enter goes on.

## Build an app with it

Tell your agent: "Build this web app using the design language in <path to this repo>. Read docs/agents/build-an-app.md there first." `#/agents` has a longer prompt to copy. Check the result with `python3 tools/check-app.py <app folder>`.

## Change the style

The Bible is the written rule, so update it with every decision (spec 7.4).

**Tokens**
1. Edit `data/tokens.json`. Or try colours live in `#/topic/tokens` and export `tokens.json` into `data/`.
2. `python3 tools/tokens-to-css.py --write` regenerates `assets/css/tokens.css` (`--check` compares without writing, no flag prints it).
3. `python3 tools/build-kit.py` refreshes the copies in `kit/`.
4. Update the token table in `bible/bible.md` 2.3 and add a changelog entry: patch for a value tweak, minor for a new token, term or component, major for an App shell change or a removal.
5. Re-check contrast (text 4.5:1, controls and focus ring 3:1, both themes).

**Content**
- Written spec: `bible/bible.md`. The Reference pages and the trainer's 23 terms are read from it at run time.
- Topic pages: `data/topics/*.json`.
- Kit markup and behaviour: `kit/index.html`, `components.md`, `layout.css`, `toolkit.js`.

## Add a topic

1. Add an entry to a file in `data/topics/` (schema in `docs/standards/architecture.md`). A new file must also be listed in `data/topics/index.json`.
2. Put its slug in a group in `data/map.json`.
3. Run `python3 tools/build-kit.py` to refresh `kit/rules.md`.

## Add a board

1. Save it as `boards/<Name>.html`, with one `.sheet` root like the others.
2. In `data/canvas.json` add `"<Name>.dc.html"` with `x`, `y`, `w`, `h` and `title` to `boards`, and add it to `order`.
3. Add it to a row in `js/landscape-data.js` (and its topics to `BOARD_TOPICS`).
4. For an example screen with callouts, add an entry to `data/callouts.json` and the name to `SCREENS` in `js/landscape-data.js`, in the same order. Check the screen order in `js/topic-boards.js` too.
5. Add a `board-<Name>` topic and put it in the Boards area of `data/map.json`.

## Structure

```
index.html            Handbook shell
AGENTS.md             agent guide for working on this repo (index)
docs/agents/          build-an-app.md: entry point for agents building apps
docs/standards/       architecture.md and the agentic project standards
docs/project/         design.md
ADDITIONS.md          Handbook-only patterns awaiting approval
bible/bible.md        the spec (source of truth)
kit/                  self-contained starter to copy into a new project
tools/                build-kit.py, tokens-to-css.py, check-app.py
assets/css/           tokens.css, bundle.css, board.css (verbatim), handbook.css, views/
assets/fonts/         self-hosted fonts and their licences
boards/               the 15 Canvas boards
data/                 tokens, canvas, callouts, map, topics
js/                   shell, router, views
```
