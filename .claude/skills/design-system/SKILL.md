---
name: design-system
description: Required before creating or changing any UI in animoflow. How to find, compose, extend or add a design-system component. Use for any page, screen, component, styling, layout, icon, color or spacing work in this project.
---

# Using the animoflow design system

Features may only use components from `@/design-system`. Raw HTML, `className` and `style` fail lint outside it.

## 1. Search
Read `src/design-system/registry.json`. Open the `.spec.md` of anything close, including "Not for", which names the right component for common mistakes.

## 2. Compose
Most needs are a combination. Layout is `Box`, `Stack`, `Grid`. Fetched data is always `DataRegion`.

## 3. Extend
An existing component is almost right? Add one option named by meaning, with a test, a preview variant and a line in its spec. Do not add `className`.

## 4. Add
Only when 1 to 3 fail.
1. Pick the level from `docs/design/components.md`.
2. Run `pnpm ds:new <level> <Name>`.
3. Write the spec. "Purpose" says why no existing component does this. Ask a person to confirm its behaviors.
4. Write the tests and commit them failing.
5. Build it from tokens and lower levels. Use Base UI for anything with focus or popups.
6. Add a preview per state and a hostile one. Replace the summary in `registry.json`.
7. Run `pnpm ds:check`, `pnpm check:fast` and `pnpm e2e`, and look at it on `/design` in both themes and on a phone.

Motion: `docs/design/motion.md`. States and words: `docs/ux.md`. Looks: `docs/design/principles.md`.
