# Architecture

animoflow draws the flowchart of any DLSU program from [animoAPI](https://docs.animo.li), lets students make their own version, and lets people submit official ones.

## Layers

Imports only go down this list. ESLint fails on anything else.

| Layer | Holds | May import |
|---|---|---|
| `src/pages` | Routes only | A feature's `index.ts`, the design system |
| `src/features/<name>` | One thing a person can do: `ui/`, `model/`, `api/`, `index.ts` | Everything below, never another feature |
| `src/flowchart/react` | The React Flow canvas. The only place that imports React Flow | Engine, design system, shared |
| `src/flowchart/engine` | Layout and arrow routes, as plain functions | Nothing |
| `src/design-system` | Everything visible | Shared |
| `src/shared` | Formatting, API client, browser settings | Nothing |

- Two features need the same thing? Move it down a layer. Do not import across.
- Other code reaches a feature, the engine or the design system only through its `index.ts`.
- Name folders after what a person does (`viewer`, `personalize`, `submit`, `review`), not after technology.

## Pages

| Address | Shows |
|---|---|
| `/` | Every program, by college, with a search and an ID number filter |
| `/flowchart?program=BSCS-ST&id=123` | One flowchart. Read only |
| `/design` | The design system |

The site is static. The browser asks animoAPI directly, so there is no server to run yet. Set `PUBLIC_API_URL` to use another animoAPI.

## Flowchart

```
animoAPI answer → normalize → place → route → Scene → toReactFlow → React Flow
```

| Step | Decides |
|---|---|
| `normalize` | Columns, boxes, which prerequisite gets which arrow, and what cannot have one |
| `place` | The row of every box. Keeps chains straight, co-requisites together, and courses without arrows at the bottom |
| `route` | The path of every arrow, through the gutters between columns and the channels between rows |
| `toReactFlow` | Which boxes and arrows are lit or dimmed. Changes no position |

- `layout(checklist)` is the whole engine. Plain data in, plain data out, no libraries, the same result every time.
- We save our own document format, never React Flow's, so its upgrades cannot break saved flowcharts.
- A course box has one fixed size, so layout never measures the page. A browser test compares it with the real box.
- The app never guesses a term. A course with empty `terms` is an option, listed beside the chart.
- A course can have two terms, so a box is identified by code, year and term. Its arrows come from the latest earlier copy.
- A prerequisite printed in the same or a later term is drawn as printed and flagged, never fixed silently.
- Each course that arrows come from gets its own lane, so arrows of different courses cross but never overlap.

**Every change to the engine is checked on all 1,496 checklists** (`sweep-*.test.ts`): each course in its printed term, no overlapping boxes, no arrow through a box or on top of another.

## Contracts

`tests/contracts` holds real animoAPI answers. Unit and browser tests use them, so the tests need no network. `pnpm contracts` refreshes them; the diff shows what changed.
