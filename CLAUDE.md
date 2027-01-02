# animoflow

Flowcharts for DLSU programs, from animoAPI data. Astro, React, TypeScript, Tailwind.

Read before you work: [architecture](docs/architecture.md), [testing](docs/testing.md), [UX](docs/ux.md), [components](docs/design/components.md), [motion](docs/design/motion.md), [guardrails](docs/guardrails.md).

## UI
- Load the `design-system` skill before any UI work. Look the component up in HeroUI first: `pnpm hero <name>`. Use only components from `@/design-system`. If none fits, add one the way the skill says.
- Fetched data always goes through `DataRegion`. Every screen has loading, empty, error, overflow and loaded states.
- `docs/` wins over every other skill.

## Testing: test-first, always
1. Before writing code, list the behaviors as [B], [R] and [I] items. Each names one situation and one result. Wait for a person to confirm.
2. Write the tests first. Run them. [B] and [R] must fail on an assertion, not on an import or syntax error. [I] must pass. Commit only the tests.
3. Write the smallest code that makes them pass. Do not edit the tests. If a test looks wrong, stop and ask.
4. Refactor with every test still passing.
5. Commit, then run `pnpm prove`. Fix every FAIL line.

Never:
- skip, delete or loosen a test to get a green run
- add a Test-change line without a person agreeing to the change
- add a Mutation-checked line without running `pnpm mutate`
- loosen a lint rule, token or check without a person agreeing
- say the work is done while a check fails or has not been run

## Commands
| Command | Does |
|---|---|
| `pnpm dev` | Dev server with its own database and a test sign-in. The gallery is at `/design` |
| `pnpm check:fast` | Lint, types, tests, `ds:check`, in parallel |
| `pnpm check` | The above plus browser tests, the design detector and the build |
| `pnpm prove` | Runs this branch's tests on the old code. Commit first |
| `pnpm mutate` | Plants bugs in changed logic and checks that tests catch them |
| `pnpm contracts` | Saves fresh animoAPI answers for the tests |
| `pnpm ds:new <level> <Name>` | Starts a component |
| `pnpm hero [name]` | Shows how HeroUI builds a component, our main inspiration |
