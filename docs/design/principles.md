# Design principles

animoflow shares its look with [animo.li](https://animo.li): Geist, the same emerald, text and error colors, radii and control sizes. The source is `src/app/globals.css` in `zelkim/animo.li`. When it changes there, change it here. Two differences are deliberate: no outlines, and no mono font.

1. **Flat. Fills separate, outlines do not.** Each surface stands out from the one behind it by color alone. No borders, dividers, rings, shadows, glows or gradients. ESLint refuses them. The exceptions are keyboard focus, and Windows high-contrast mode, which removes fills and so gets plain edges.
2. **Black first, one color.** Dark is the default for everyone; light is a choice. Grays are neutral, never tinted green. Emerald marks the current page, links, the one main action and a chosen course. Decoration never uses it.
3. **One typeface.** Geist for everything, codes included, as on animo.li. Codes stand out by weight, never by a mono font. Interface text is 14 px by default. Text is antialiased, which keeps light text on black from looking heavy on macOS.
4. **The flowchart is the page.** Controls stay small and out of its way.
5. **Like the printed one.** Years and terms across the top, code and units in each box, right-angle arrows, unit totals, a legend. A student should recognize it.
6. **Both themes are equal.** Every token has a light and a dark value.

## Tokens

`src/design-system/tokens/tokens.css` is the only stylesheet and the only place for raw values. Tailwind's defaults are removed, so a class that is not a token does not exist.

| Group | Tokens |
|---|---|
| Fill ladder, back to front | `base` page and canvas, `panel` content, `raised` groups and inputs, `control` things to press, `control-strong` their hover and second tone |
| Hover on a plain item | `hover` |
| Text | `ink`, `body`, `muted` |
| Emerald | `accent`, `accent-fill`, `accent-soft` |
| Status | `danger`, `warning`, each with `-soft` |
| Space | 0, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16 (× 4 px) |
| Text size | `xs` 12, `sm` 14, `md` 16, `lg` 18, `xl` 22, `2xl` 30 px |
| Corners | `sm`, `md`, `lg`, `full` |

## Weights

Each kind of text has its own weight, so its role shows before its size does.

| Weight | For |
|---|---|
| 700 bold | The page title and the app name |
| 600 semibold | Section, dialog and error titles, course codes |
| 500 medium | Buttons, badges, labels, menu links |
| 400 normal | Everything people read, and units |

These are animo.li's weights. `Heading` also offers 300 and 800 for a landing page or another very large title.

Make one step in weight or one step in color, rarely both. Two texts side by side should differ by at least 200 when they play different roles, such as a code (600) and its units (400).

## Choosing a fill

Move one step or more up the ladder from whatever is behind. `base` → `panel` → `raised` → `control`. Neighbors on the ladder differ by at least 1.12:1, which a browser test checks. The header and side navigation sit on `base`, so content is what stands out. If two things look merged, change the fill or add space. Never add a line.

## Icons

Lucide only, through `Icon`. The size is named after the text beside it, about 1.2 times as large, and centered on the first line.

| Beside text | Icon | Used in |
|---|---|---|
| `xs` 12 px | `xs` 14 px | Badge, CourseBox, external links |
| `sm` 14 px | `sm` 16 px | Button, inputs, Notice |
| `md` 16 px | `md` 20 px | Panel title |
| `lg` 18 px | `lg` 24 px | ErrorState |

An icon on its own is 16 px, in a 32 or 36 px button.

Add a token only when two components need it, and give it a light and a dark value.
