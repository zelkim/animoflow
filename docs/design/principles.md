# Design principles

The look comes from the [animoAPI docs](https://docs.animo.li).

1. **Quiet surfaces, thin lines.** Depth comes from four neutral surfaces and 1 px lines. No shadows, glows or gradients in the app.
2. **Green means something.** The current page, links and the one main action. Decoration never uses it.
3. **Codes are mono.** Course codes, IDs and units use JetBrains Mono. Everything else is Inter.
4. **The flowchart is the page.** Controls stay small and out of its way.
5. **Like the printed one.** Years and terms across the top, code and units in each box, right-angle arrows, unit totals, a legend. A student should recognize it.
6. **Both themes are equal.** Every token has a light and a dark value.

## Tokens

`src/design-system/tokens/tokens.css` is the only stylesheet and the only place for raw values. Tailwind's defaults are removed, so a class that is not a token does not exist.

| Group | Tokens |
|---|---|
| Surfaces, back to front | `base`, `panel`, `raised`, `hover` |
| Lines | `line`, `line-strong`, and `control` for things you can operate (3:1) |
| Text | `ink`, `body`, `muted` |
| Green | `accent`, `accent-fill`, `accent-soft` |
| Status | `danger`, `warning`, each with `-soft` |
| Space | 0, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16 (× 4 px) |
| Text size | `xs` 12, `sm` 13, `md` 15, `lg` 18, `xl` 22, `2xl` 30 px |
| Corners | `sm`, `md`, `lg`, `full` |

Add a token only when two components need it, and give it a light and a dark value.
