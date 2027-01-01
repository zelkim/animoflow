# Motion

Motion explains what changed. If nothing would be lost without it, leave it out. One style for the whole app: quick, calm, no bounce.

| Token | Time | For |
|---|---|---|
| `duration-quick` | 120 ms | Hover, press, tooltips |
| `duration-standard` | 200 ms | Dialogs, menus, content changes |
| `duration-slow` | 300 ms | Large panels. The maximum |

| Curve | For |
|---|---|
| `ease-out` | Anything that enters, leaves or responds |
| `ease-in-out` | Something moving from one place to another |

## Rules

1. Only `transform` and `opacity` move. Colors may fade.
2. Never `ease-in`, `linear` (except a spinner), `transition-all`, or starting from `scale-0`. Start from 0.95 and transparent.
3. **No animation** for keyboard shortcuts, panning, zooming or dragging. The canvas follows the hand.
4. Buttons press to 0.97 (`press`).
5. Things grow from what opened them. Dialogs are the exception and stay centered.
6. Leaving is quicker than entering: a dialog takes 200 ms to open and 120 ms to close. An animation can always be interrupted.
7. In a group, 20 to 40 ms apart and under 200 ms in total.
8. With reduced motion, fades stay and movement goes. Use `motion-safe:` for anything that moves.

## Where effects are allowed

React Bits and [Paper shaders](https://shaders.paper.design) (`@paper-design/shaders-react`) are for the landing page only, wrapped as a design-system component, one per page, with a still image for reduced motion. Never on the flowchart or in the editor.

## When skills disagree

Our docs → `emil-design-eng` → `impeccable` → `motion-design` → the rest. For example, `motion-design` suggests `ease-in` for exits and three layers of motion. We do neither.
