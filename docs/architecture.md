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

## Flowchart (Milestone 2 on)

```
animoAPI response → normalize → place → route → toReactFlow → React Flow
```

- We save our own document format, never React Flow's, so its upgrades cannot break saved flowcharts.
- A course box has one fixed size, so layout never measures the page.
- The app never guesses a term. A course with empty `terms` is an option, listed beside the chart.
- A course can have two terms, so a box is identified by code, year and term.
- A prerequisite printed in the same or a later term is drawn as printed and flagged, never fixed silently.
