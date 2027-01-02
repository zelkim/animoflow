# Guardrails

Instructions guide. Checks stop. Every rule here has a check that fails.

| Rule | Check |
|---|---|
| Layers and feature boundaries | ESLint `boundaries/*` |
| React Flow only in `flowchart/react`, UI libraries only in the design system | ESLint `no-restricted-imports` |
| No raw HTML, `className` or `style` outside the design system | ESLint `animoflow/no-raw-ui` |
| `pg` and `better-auth` only in `src/server`, which knows no React or Astro | ESLint restricted imports |
| Only tokens: no arbitrary values, raw colors, thick lines, shadows or off-system motion | ESLint `animoflow/no-off-system-values`, `tailwind/no-unknown-classes` |
| No box inside a box | ESLint `animoflow/no-nested-panels` |
| No vague messages | ESLint `animoflow/no-vague-copy` |
| Complete components | `pnpm ds:check` |
| Test standard | ESLint `animoflow/test-standard` |
| Tests can really fail | `pnpm prove` |
| New logic survives planted bugs | `pnpm mutate`, by hand. Not in CI |
| Accessibility, overflow, real sizes | `pnpm e2e` on `/design` |
| Generic AI-looking design | `pnpm slop` (impeccable) |

`eslint-disable` comments do nothing in this project.

## When they run

| Moment | What |
|---|---|
| Each agent edit | Lint on that file |
| End of each agent turn | `pnpm check:fast`: lint, types, tests, `ds:check` |
| Before a push | `pnpm check:fast` and `pnpm prove` |
| CI | Everything except `pnpm mutate`, in parallel |

Changing a rule needs a person's agreement. The rules have their own tests in `eslint-rules/guardrails.test.ts`, so loosening one shows up as an edited test.
