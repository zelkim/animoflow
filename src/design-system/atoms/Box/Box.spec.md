# Box

A plain container: surface, padding, border, sideways scroll.

## Purpose
Groups content on a surface. The lowest-level layout piece.

## States
Surfaces: none, base, panel, raised, canvas. Optional border and sideways scroll.

## Content
Shrinks below its content, so long text inside can be cut or wrapped.

## Accessibility
A scrolling box takes keyboard focus and must have a `label`. Use `as` for landmarks.

## Not for
A titled section. Use Panel.
