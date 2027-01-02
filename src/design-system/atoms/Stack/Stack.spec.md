# Stack

Places items in a row or column with an even gap.

## Purpose
All spacing between siblings comes from a Stack, never from margins.

## States
Row or column, five gaps, alignment, optional wrapping. A row can be `stacked` on phones.

## Content
Items may shrink. Turn on `wrap` for rows that can run out of space, and `stacked` when one item is a long text that needs the whole width of a phone.

## Accessibility
Use `as="ul"` with `as="li"` when the items are a list.

## Not for
Equal-width columns. Use Grid.
