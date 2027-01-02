# Select

Picks one option from a list.

## Purpose
The only dropdown in the app. It opens our own list, so it looks and works the same in every browser.

## States
An option can carry a caveat: a warning sign, with the words for screen readers and on hover.
Nothing chosen (shows what to choose), chosen, open, hover, focus, disabled, and waiting: it cannot be pressed until the page is ready. With the label above, or beside it (`inline`), where it is always as wide as its longest option, so choosing moves nothing. An option can have a `color`: a dot in the list, and the tint of the box once chosen. A `quiet` option, such as "Any", leaves the box without a fill.

## Content
The chosen option is cut when it is too long for the box. In the list it wraps. The list is as wide as the box or wider, scrolls inside, and never leaves the screen.

## Accessibility
Announced as a combobox with its label. Enter, Space or an arrow opens it, arrows and typing move, Enter chooses, Escape leaves it as it was. The chosen option has a check, not only a color.

## Not for
Two or three options that fit on the page, or finding something in a long list of things. Use SearchField for that.

## Inspiration
HeroUI `select`. Taken: no line but a fill that lightens under the pointer, rounded highlights, a check at the end, the arrow that turns, the list scrolling inside its rounded frame, opening from 95% size. It closes at once, without a fade: keys pressed during one would be lost. Left: its shadow, because our surfaces stand out by fill, and choosing several or clearing, because nothing needs it. Its 36 px rows became 32 px, the same as our small buttons, and options are semibold.
