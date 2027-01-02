# UX standard

Every screen that shows data has five states: **loading, empty, error, overflow, loaded**. Most rules are built into components, so using the component is following the rule.

## Loading

| Rule | How |
|---|---|
| Header, navigation, titles and search stay on screen. Only the data area changes | `DataRegion` around the data, nothing else |
| No flicker: nothing for 500 ms, then the skeleton for at least 200 ms | `DataRegion` |
| Skeletons match the real content's shape and count. Known labels are shown for real | `Skeleton` |
| A refresh keeps the rows, slightly dimmed | `DataRegion refreshing` |
| `null` means not loaded. `[]` means there are none. A failure is never `[]` | `DataRegion data` |
| Work over about 5 seconds says what is happening and how far it is | Add a progress component with the first feature that needs it |

## Changes

| Rule | How |
|---|---|
| Show small, reversible changes at once. Undo them with a message if saving fails | `useVersion` keeps the change and shows a lasting warning instead, because the work exists nowhere else |
| Never do that for deleting, submitting or approving | Wait for the answer, `Button` busy |
| One click, one request. The button keeps its width | Return the promise from `Button onClick` |
| What someone enters before the page is ready counts | `useEarlyInput`, inside Input and TextArea |
| A button that opens something cannot be pressed before it can open | `useReady`, inside Select and Popover |
| A refused save keeps everything typed, and says why at the top | `Field serverError` and `Notice` |

## Empty

| Situation | Say |
|---|---|
| First use | What goes here, how to add it, one main button |
| Search found nothing | The search itself, and a button to clear it |
| All done | Good news. No button |

Title of three or four words, then one sentence. `EmptyState` asks for the reason.

## Errors

- Say what failed, in plain words, and whose fault it is. Offer **Try again**. Show an ID that can be copied. `ErrorState` asks for these.
- One `DataRegion` per panel, so one failure never hides the rest.
- Part of it failed? Say how much: "4 of 5 loaded". Keep a `Notice` until it is fixed. Never rely on a message that disappears.
- Validate after someone has typed and left the field. Clear the error on the keystroke that fixes it. `Field` does this.
- Never color alone. Always an icon and words.

## Overflow and odd data

| Data | Show |
|---|---|
| Missing units or values | "not set", and leave it out of totals. Never `undefined` or `NaN` |
| Long titles | Wrap, or cut with `Text lines` |
| Unbroken strings | They wrap or are cut. Every component is tested with 60 characters |
| Zero, one, many | `plural()`: "No courses", "1 course", "2 courses" |
| Large numbers | Exact below 1,000. Round only when space is short |

## Words

- Buttons: a verb and an object, "Save version".
- No blame, no "oops", no "something went wrong".
- The data is unofficial. Say so wherever a student might enlist from it.

## Moving around a flowchart

The wheel goes up and down, Shift + wheel left and right, Ctrl, Cmd or Alt + wheel zooms at the pointer. Dragging and pinching work too. Every canvas does the same, through `FlowCanvas`. `CanvasKeys` names the keys, and only where there is a mouse.

## Keyboard and screen readers

Everything works without a mouse. Focus is always visible. Text contrast is at least 4.5:1. Control lines are faint, so each control also has a visible label or icon. Color swatches are 24 px. Other controls are 32 or 36 px tall with a mouse and at least 44 px on a touch screen. The components do this. Layouts must survive 320 px and text at 200%.
