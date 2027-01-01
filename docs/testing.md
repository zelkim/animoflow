# Testing: test-first, always

Every behavior change arrives with a test that **fails on the old code and passes on the new code**. `pnpm prove` checks that by running it. Based on the "Test-first standard for agentic development".

## Tags

| Tag | Proves | Old code | New code |
|---|---|---|---|
| `[B1]` Behavior | The feature does what was agreed | Fails | Passes |
| `[R1]` Regression | The reported bug is gone | Fails | Passes |
| `[I1]` Invariant | What must not change did not change | Passes | Passes |

## The loop

1. **Name behaviors.** One situation and one result each. A person confirms the list.
2. **Write the tests** and commit them failing on an assertion, not on an import. `[I]` tests are committed passing.
3. **Write the code.** Do not touch the tests. If one looks wrong, stop and ask.
4. **Refactor** with every test passing.
5. **Prove.** Commit, then `pnpm prove`. Fix every FAIL line.

## Commit lines

| Line | When |
|---|---|
| `Test-change: <test file> <reason>` | A person agreed to change or remove an existing test. One line per file |
| `Mutation-checked: <result>` | New modules, after running `pnpm mutate`. CI does not run it again, because it takes longer than 45 minutes there, so the line is only as good as the run behind it |

## Where a test belongs

| Layer | Proves | Tool |
|---|---|---|
| Logic (`engine`, `model`, `shared`) | Rules, limits, layout | Vitest, no mocks |
| Component | What appears, what a click or key does | Vitest and `tests/render.tsx` |
| Contract | Our fake API response matches the real one | JSON in `tests/contracts` |
| Browser | Real sizes, overflow, contrast, keyboard, dragging | Playwright, `tests/e2e` |

## Cases every screen needs

Loading, empty, load failed, success with the longest realistic label, no permission, save failed with input kept, double click, keyboard.

## Cases every endpoint needs (from Milestone 4)

Success read back from the database, not signed in (401), no permission (403), someone else's record, invalid input (400), repeated or simultaneous request, failure partway, side effects once. A mocked query never proves a `[B]` or `[R]`.

## Rules

- The title is a sentence about behavior. One behavior per test.
- Expected values are written by hand, never computed with the code under test.
- Assert the outcome. "Was called" counts only when the call is the outcome.
- Test both sides of every limit: 499 ms and 500 ms.
- Mock only at the edges. Fix the clock. Never sleep.

ESLint refuses: missing tags, vague titles, `.skip`, `.only`, `.todo`, retries, snapshots, class assertions, sleeps, and tests that assert nothing exact.
