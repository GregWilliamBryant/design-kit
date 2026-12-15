# Toolkit Handbook

> **Status:** pre-alpha. I use it, but expect issues. Not recommended for adoption yet. Please [report problems](https://github.com/GregWilliamBryant/design-kit/issues).

Toolkit is a design language for web apps: a layout, a visual vocabulary and a set of components, settled once so that each new app does not start by redefining them. This repo is its managed home. The Handbook is a web app for exploring and reading the language, and the kit is a starter that AI coding agents copy to build apps in it. Each app can keep its own version and change at its own pace, and you can move them all forward together when you choose. Everything is plain HTML, CSS and JavaScript, with no build step.

See [docs/project/design.md](docs/project/design.md) for the full story, and [docs/standards/handbook-workflows.md](docs/standards/handbook-workflows.md) for how to change it.

## Run it

```
python3 -m http.server 8000
```

Open http://127.0.0.1:8000. Opening `index.html` from disk does not work, because the app loads its content with `fetch`.

## Build an app with it

Tell your agent: "Build this web app using the design language in <path to this repo>. Read docs/agents/build-an-app.md there first." `#/agents` in the Handbook has a longer prompt to copy.

## Licence

MIT. See [LICENSE](LICENSE). The bundled fonts are under the SIL Open Font License (see `assets/fonts/`).

*Use at your own risk, with reasonable precautions of your own: provided as is, with no warranty and no guarantee that it is fit for any purpose.*
