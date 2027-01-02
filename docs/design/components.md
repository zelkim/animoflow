# Components

See them all, in every state, at `/design`. The list is `src/design-system/registry.json`.

## Levels

| Level | Is | May use |
|---|---|---|
| Atom | One element with one job | Atoms, `lib` |
| Molecule | A few atoms that do one thing together | Atoms |
| Organism | A whole section | Atoms, molecules |
| Template | The frame of a page | Atoms, molecules, organisms |

## Every component has

| File | Holds |
|---|---|
| `Name.spec.md` | Purpose, States, Content, Accessibility, Not for |
| `Name.test.tsx` | One tagged test per behavior |
| `Name.tsx` | The component, from tokens and lower levels only |
| `Name.preview.tsx` | One variant per state, and one with hostile data |
| `index.ts` | Its exports |

`pnpm ds:check` fails if any is missing or still says TODO.

## Rules

- Outside the design system there is no raw HTML, `className` or `style`. Layout comes from `Box`, `Stack` and `Grid`.
- No `className` prop. A new look is a new, named option, or it does not exist.
- Options are named by meaning (`tone="danger"`), not by looks (`color="red"`).
- Names that screen readers need are required props.
- Libraries (Base UI, Lucide, React Bits, Bklit, Paper shaders) are wrapped here and imported nowhere else.

## Adding one

Follow `.claude/skills/design-system/SKILL.md`: search, compose, and only then `pnpm ds:new <level> <Name>`.
