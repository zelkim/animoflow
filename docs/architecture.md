# Architecture

animoflow draws the flowchart of any DLSU program from [animoAPI](https://docs.animo.li), lets students make their own version, and lets people submit official ones.

## Layers

Imports only go down this list. ESLint fails on anything else.

| Layer | Holds | May import |
|---|---|---|
| `src/pages` | Routes only | A feature's `index.ts`, the design system, and in `src/pages/api` the server's `index.ts` |
| `src/server` | Signing in, the database, and who may do what | Engine, shared |
| `src/features/<name>` | One thing a person can do: `ui/`, `model/`, `api/`, `index.ts` | Everything below, never another feature |
| `src/flowchart/react` | The React Flow canvas, the details of a course, and `Workspace`, the page around them. The only place that imports React Flow | Engine, design system, shared |
| `src/flowchart/engine` | Layout and arrow routes, as plain functions | Nothing |
| `src/design-system` | Everything visible | Shared |
| `src/shared` | Formatting, API client, browser settings | Nothing |

- Two features need the same thing? Move it down a layer. Do not import across.
- Other code reaches a feature, the engine or the design system only through its `index.ts`.
- Name folders after what a person does (`viewer`, `personalize`, `submit`, `review`), not after technology.

## Pages

| Address | Shows |
|---|---|
| `/` | Search first. Before typing: the last opened flowcharts and the colleges, each closed. Double degrees share one row per first degree |
| `/flowchart?program=BSCS-ST&id=123` | One flowchart. Read only |
| `&view=checklist` | On a flowchart, a version or a shared one: the same courses as a table per term |
| `/courses`, `/course` | Every course, and one of them: what it needs and leads to in a chosen program |
| `/mine` | A student's own versions, kept on this device |
| `/mine/edit?version=…` | One version, open for editing. `?program=&id=` starts a new one |
| `/mine/shared#…` | A version someone shared. Read only |
| `/submit` | Start a flowchart, drafts on this device, and what someone sent |
| `/submit/edit?program=&id=` | The full editor. `?draft=` opens a draft, `?again=` a submission sent before |
| `/submit/send?draft=` | Sign in, add the source, send |
| `/review`, `/review/one?id=` | The queue, and one submission beside its source. Reviewers only |
| `/privacy` | What is stored, who sees it, how long. **Change it in the same commit as what it describes** |
| `/design` | The design system |

Every page is a static file, and the browser asks animoAPI directly. Only `/api` runs on a server. When it is down, flowcharts and personal versions still open. Set `PUBLIC_API_URL` to use another animoAPI.

## Flowchart

```
animoAPI answer → normalize → rearrange → place → route → Scene → toReactFlow → React Flow
```

| Step | Decides |
|---|---|
| `normalize` | Columns, boxes, which prerequisite gets which arrow, and what cannot have one |
| `rearrange` | In a student's version: which courses go to another term and row, and what arrow direction that gives |
| `place` | The row of every box. Keeps chains straight, co-requisites together, and courses without arrows at the bottom |
| `route` | The path of every arrow, through the gutters between columns and the channels between rows |
| `toReactFlow` | Which boxes and arrows are lit or dimmed. Changes no position |

- `audit(scene, version)` adds up a student's own grades. Grades stay in the browser: `encodeVersion` drops them unless asked, and the backup file always has them.
- `src/flowchart/document` draws printed pages. `compose(program, choices)` returns shapes and text. `toPdf` and `drawPage` only write them down, so the preview, the PDF and the PNG are the same. Fonts and jsPDF load when someone exports. Colors come from `--paper-*` in tokens.css. A sweep checks every checklist on both papers.
- `getClosestFlowchart` borrows from the closest ID number when a program has none for the one asked for (`src/shared/closest.ts` has the rules). Submitting and reviewing use `getFlowchart`, which never borrows.
- `toChecklist(scene)` turns the same scene into the table per term of an official document, so a moved course moves there too.
- `layout(checklist)` is the whole engine. Plain data in, plain data out, no libraries, the same result every time.
- We save our own document format, never React Flow's, so its upgrades cannot break saved flowcharts.
- A course box has one fixed size, so layout never measures the page. A browser test compares it with the real box.
- The app never guesses a term. A course with empty `terms` is an option, listed beside the chart.
- Term totals are animoAPI's `termTotals`, as printed: `17(3)` is 17 academic and 3 non-academic units. Only when a student moves a course are its two terms added up again, by the same rules (`units.ts`).
- A course can have two terms, so a box is identified by code, year and term. Its arrows come from the latest earlier copy.
- A prerequisite printed in the same or a later term is drawn as printed and flagged, never fixed silently.
- Each course that arrows come from gets its own lane, so arrows of different courses cross but never overlap.

**Every change to the engine is checked on all 1,721 checklists** (`sweep-*.test.ts`): each course in its printed term, no overlapping boxes, no arrow through a box or on top of another.

## Personal versions

- A version holds **only the changes**: color, note and place, by box key. The chart always comes from animoAPI, so corrections reach saved versions.
- A box key is the code (`CCPROG1`, or `CODE#2` for a later copy), without the term, so changes survive when a checklist moves a course.
- Changes to a course that is no longer on the checklist are kept and named, never dropped silently.
- Stored in `localStorage`, one entry per version, at every change. There is no save button. Two tabs with the same version stay in step.
- A share link holds the whole version after `#`, packed. Browsers never send that part, so notes reach no server.
- Links and files can come from anyone: `parseVersion` checks every field and limit, and unpacking stops at 500 kB.
- With a mouse, courses are dragged. With a finger a drag scrolls, and the Term field moves them. The keyboard uses the Term field too.

## Official flowcharts from people

```
draft (this device) → findProblems → sign in, source → POST /api/submissions → queue → approve → GET /api/published → getFlowchart
```

- Browsers keep animoAPI's answers for an hour. One that lacks a part the app needs is asked for once more, past that copy (`read` in `shared/animoapi.ts`), so an update of animoAPI breaks no page.
- `getFlowchart` in `shared/flowcharts.ts` is how every page gets a flowchart: an approved submission if there is one, otherwise animoAPI. It waits at most 2.5 seconds for our server.
- A submission holds a whole flowchart, not changes. `compare` shows a reviewer what differs from the one shown now.
- `fingerprint` of the flowchart a draft started from goes along. When it no longer matches, the reviewer is warned.
- **The server trusts nothing it is sent.** `api.ts` checks the sender, the origin, every field, the problems again, and what kind of file the source really is.
- A submission is decided on once. Approving replaces the one before. Taking down removes all of them, so animoAPI's is back.
- The five waiting per person are numbered slots with a unique index, so a burst of requests cannot pass the limit.
- Names, emails, notes and sources go only to reviewers and the sender. `/api/published` has none of them.
- Sign-in keeps no IP address, browser details, picture or Google tokens (`databaseHooks` in `auth.ts`).
- Deleting an account is one SQL statement, so it cannot stop halfway. Approved flowcharts stay, without the person.
- Sources are erased 30 days after a decision (`SOURCE_DAYS`), checked every hour.
- Reviewers are the emails in `REVIEWERS`, confirmed by Google.

## Running it

- **This computer:** `pnpm dev`. It needs no database: `scripts/with-db.mjs` runs PGlite and keeps its data in `.data`. You can sign in as anyone with the test sign-in; `reviewer@test.local` is a reviewer. That sign-in only exists on localhost.
- **A server:** copy `.env.example` to `.env`, fill it in, then `docker compose up -d --build`. Put a proxy with HTTPS in front. Tables are made at the first request.
- **Backups:** the `data` volume holds every submission and source. Nothing else is stored. A backup also holds people who have since deleted their account, so do not keep backups longer than 30 days.

## Contracts

`tests/contracts` holds real animoAPI answers. Unit and browser tests use them, so the tests need no network. `pnpm contracts` refreshes them; the diff shows what changed.
