# Box

A plain container: surface, padding, sideways scroll.

## Purpose
Groups content on a surface. The lowest-level layout piece.

## States
Surfaces: none, base, panel, raised, canvas. Optional sideways scroll. Put a box on the surface one step away, so the fill alone separates it.

## Content
Shrinks below its content, so long text inside can be cut or wrapped.

## Accessibility
A scrolling box takes keyboard focus and must have a `label`. Use `as` for landmarks.

## Not for
A titled section. Use Panel.
