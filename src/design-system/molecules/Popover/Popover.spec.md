# Popover

A few controls that open beside their button.

## Purpose
Dialog covers the page and asks for a decision. This stays beside what it belongs to, and a click elsewhere closes it.

## States
Closed, open, small, large, and waiting: its button cannot be pressed until the page is ready. Long content scrolls inside, and it never leaves the screen.

## Content
A short title, then the controls. Hide the title only when the button already says the same.

## Accessibility
A dialog named by its title. Focus moves in, Escape closes it, and focus returns to the button.

## Not for
Picking one of a list. Use Select. A decision that cannot be undone. Use Dialog.

## Inspiration
HeroUI `popover`. Taken: a raised surface with large corners and even padding, growing from its button. Left: the arrow, and the shadow, because nothing here has one.
