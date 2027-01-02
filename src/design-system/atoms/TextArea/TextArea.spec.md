# TextArea

A bare box for a few lines of text.

## Purpose
The building block for a multi-line Field.

## States
Default, focus, invalid (a red line), disabled.

## Content
Grows with the text up to 24 rem, then scrolls. Unbroken text wraps.

## Accessibility
Needs a `label`, or a visible label pointing at its `id`.

## Not for
Forms. Use Field with `multiline`, which adds the label, hint and error.
