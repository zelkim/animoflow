# Box

A plain container: surface, padding, sideways scroll.

## Purpose
Groups content on a surface. The lowest-level layout piece.

## States
Surfaces: none (the default), outline, object (fill and line), canvas. Optional sideways scroll. Most boxes need no surface: space groups things first.

## Content
Shrinks below its content, so long text inside can be cut or wrapped.

## Accessibility
A scrolling box takes keyboard focus and must have a `label`. Use `as` for landmarks.

## Not for
A titled section. Use Panel.
