# Toolkit Handbook — agent guide

- Project intent and roadmap: [docs/project/design.md](docs/project/design.md)
- Engineering standards: [docs/standards/](docs/standards/) (contracts and working rules: [architecture.md](docs/standards/architecture.md))
- Serving, changing the style, adding topics and boards: [docs/standards/handbook-workflows.md](docs/standards/handbook-workflows.md)
- Agentic project standards (full text): [docs/standards/agentic-project-standards.md](docs/standards/agentic-project-standards.md)
- Agent guidance: [docs/agents/](docs/agents/)
- Autonomous delivery: [docs/agents/autonomous-loop.md](docs/agents/autonomous-loop.md)
- **Building an app in this design language?** Read [docs/agents/build-an-app.md](docs/agents/build-an-app.md). The rest of this file is about working on this repo.

## Before touching anything

- Read [docs/standards/architecture.md](docs/standards/architecture.md) first. `bible/bible.md` is the source of truth for style and content; do not invent style, ask the owner.
- No framework, no build step, no external requests. Serve with `python3 -m http.server`.
- Never edit `assets/css/tokens.css`, `bundle.css` or `board.css` by hand, or `boards/`. Tokens change in `data/tokens.json`, then `python3 tools/tokens-to-css.py --write`.
- After changing tokens, fonts, `bundle.css` or topics run `python3 tools/build-kit.py` (`--check` to verify). `kit/index.html`, `layout.css`, `toolkit.js` and `components.md` are hand-written.
- `python3 tools/check-app.py kit` must pass.
- Handbook UI follows the rules in [docs/agents/build-an-app.md](docs/agents/build-an-app.md). A pattern that Toolkit does not have goes in `ADDITIONS.md` for the owner to approve.
- British English, sentence case.
