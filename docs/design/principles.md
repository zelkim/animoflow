# Design principles

Two sources. **Colors and font** come from [animo.li](https://animo.li), so all Animo projects match. **How components are shaped and behave** comes from [HeroUI](https://heroui.com): flat fills instead of lines, the same few sizes everywhere, quiet motion. Look a component up with `pnpm hero <name>` before building or changing it. Where the two or a skill disagree, this page decides.

Font, surfaces, lines, text, accent, radii and control sizes are animo.li's exact values, from `src/app/globals.css` in `zelkim/animo.li`. A browser test compares the colors. When it changes there, change it here.

Design guides call this style **borders-only, or flat**: the look of Linear, Vercel and Supabase. The idea under it is Gestalt's **proximity before common region**: group with space first, and draw a box only when space cannot do it.

1. **One background runs under everything.** Header, side navigation and content share it. No section has its own fill.
2. **Group in this order, and stop at the first that works.**
   1. Space: close together means related.
   2. Type: a white title over muted text.
   3. A hairline between regions or sections (`line-faint`).
   4. A box (`Panel`, a faint fill without a border), for an object someone can pick, move or repeat.
3. **Two tones of text.** White is what matters, muted is the rest. If everything is white, nothing is.
4. **Emerald means something.** The current page, links, the one main action and a chosen course. Decoration never uses it.
5. **Lines are hairlines.** 1 px and nearly invisible. No thick borders, shadows, glows or gradients. Lint refuses them. **Fields, dropdowns, secondary buttons, notices and panels have none:** they stand out by their fill (`field`), which lightens under the pointer (`field-hover`). Only an error draws a line.
6. **One typeface.** Geist for everything, codes included, 14 px by default. Codes stand out by weight, not by a mono font.
7. **The flowchart is the page.** Controls stay small and out of its way.
8. **Like the printed one.** Years and terms across the top, code and units in each box, right-angle arrows, unit totals, a legend.
9. **Dark only**, as on animo.li.

## Box or no box?

| Thing | Use |
|---|---|
| Part of a page: options, notes, legend, settings | `Section` |
| One of several saved versions, a submission, a program to pick | `Panel` |
| A course | `CourseBox` |
| A decision on top of the page | `Dialog` |
| A lasting message | `Notice` |

More than one box of different kinds on a screen is a sign that space or a `Section` should do the work. A `Panel` inside a `Panel` fails lint.

## Tokens

`src/design-system/tokens/tokens.css` is the only stylesheet and the only place for raw values. Tailwind's defaults are removed, so a class that is not a token does not exist.

| Group | Tokens |
|---|---|
| Surfaces | `base` everywhere, `panel` menus and tips, `raised` badges, popovers and placeholders, `field` inputs, secondary buttons, panels and notices, `hover` |
| Lines | `line-faint` regions, `line` objects, `line-input` the empty color swatch |
| Text | `ink`, `muted` |
| Emerald | `accent`, `accent-hover`, `accent-soft`, `on-accent` |
| Status | `danger`, `warning`, each with `-soft`, and `danger-fill` |
| Space | 0, 0.5, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 16 (× 4 px) |
| Text size | `xs` 12, `sm` 14, `md` 16, `lg` 18, `xl` 22, `2xl` 30 px |
| Corners | `sm` 6, `md` 8, `lg` 10, `xl` 14 px, `full` |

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

## Icons

Lucide only, through `Icon`. The size is named after the text beside it, about 1.2 times as large, and centered on the first line.

| Beside text | Icon | Used in |
|---|---|---|
| `xs` 12 px | `xs` 14 px | Badge, CourseBox, external links |
| `sm` 14 px | `sm` 16 px | Button, inputs |
| `sm` 14 px, two lines | `md` 20 px | Notice |
| `md` 16 px | `md` 20 px | Panel title |
| `lg` 18 px | `lg` 24 px | ErrorState |

An icon on its own is 16 px, in a 32 or 36 px button. Above the title of an empty or error state it is `xl`, 48 px with a thinner line, and every empty state has one.

Add a token only when two components need it, and only if animo.li has no value for it.
