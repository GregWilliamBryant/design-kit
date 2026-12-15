# design-kit

The Toolkit Handbook: a plain HTML, CSS and JavaScript web app that shows the design language, and the source that agents build other apps from.

**Building an app in this design language?** Read `AGENTS.md`. The rest of this file is about working on this repo.

- Read `ARCHITECTURE.md` first. `bible/bible.md` is the source of truth for style and content; do not invent style, ask the owner.
- No framework, no build step, no external requests. Serve with `python3 -m http.server`.
- Never edit `assets/css/tokens.css`, `bundle.css` or `board.css` by hand, `boards/`, or `staged/`. Tokens change in `data/tokens.json`, then `python3 tools/tokens-to-css.py --write`.
- After changing tokens, fonts, `bundle.css` or topics run `python3 tools/build-kit.py` (`--check` to verify). `kit/index.html`, `layout.css`, `toolkit.js` and `components.md` are hand-written.
- `python3 tools/check-app.py kit` must pass.
- Handbook UI follows the rules in `AGENTS.md`. A pattern that Toolkit does not have goes in `ADDITIONS.md` for the owner to approve.
- British English, sentence case.
