# Toolkit Handbook — design

## Context

With AI, building a helpful web app is no longer constrained by effort. But every build repeats the same loop: defining the layout, then the visual vocabulary. Toolkit settles that once. The design can then evolve independently in each app, or be moved forward as a group when the owner chooses. The kit gets out of the way of the app build stage. The Handbook is where the owner sees and manages the language, and the kit and brief are what agents build from.

## Goals

- An agent can start an app in this language with no layout or vocabulary decisions. It copies the kit and builds.
- Each app can keep its own version of the design and change at its own pace.
- The owner can move all apps forward together when they decide to. Versioned changes (patch, minor, major, with renamed terms recorded) make that possible.
- The language is a visual reference first and a written record second. The owner can see it, and agents can read it.
- Agents never invent style. Gaps go to the owner.

## Non-goals

- It is not an app, and not a framework or build pipeline.
- It does not constrain what an app does, only how it looks and is named.
- It is not a general component library for other design languages.
- Tooling to upgrade apps between kit versions (version recording, diffs, behind-checks) is out of scope for now.

## Guiding principles

- The Bible wins. Where it is silent, ask the owner.
- The kit stays small and copyable, so it does not slow the build stage.
- Visual before words.
- Dark first, light always supported.
- Changes are explicit and versioned, so each app can choose when to adopt them.

## Success statement

A new app goes from request to a compliant, good-looking build with no design discussion. A design change is made once, with a version and a changelog, and each app adopts it when the owner chooses.

## Roadmap

### MS 1 — Handbook and kit — Complete

The Handbook displays the language, and the kit and brief let an agent build compliant apps from it.

### MS 2 — Forms, tables and states — Todo

Decide how forms, dense data tables, empty states and loading states look, so apps stop meeting gaps in the most common screens.

### MS 3 — Visual details — Todo

Decide the icon set, motion detail, Lift versus Float and whether `prose` uses a serif, so the language is complete enough to leave alone.
