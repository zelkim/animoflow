# BadgePicker

Picks one short value, shown as a colored badge.

## Purpose
Select needs room for a word and an arrow. In a narrow column, and with values of one to three letters, a badge that opens its own choices takes half of that.

## States
Empty (a plus), chosen, going on (a spinner), open. In the popover the chosen badge is filled and the others are pale.

## Content
One to three letters or digits. The full name is in the popover and for screen readers.

## Accessibility
A button that says its label and value, such as "Grade for CCPROG1, Passed". Color is never the only sign: the letters say the same.

## Not for
Long names. Use Select.

## Inspiration
HeroUI `popover` and `chip`. Taken: fully rounded, solid chips of one height, and a popover that hugs them. Left: the chip's close button, because Clear selection says what it does.
