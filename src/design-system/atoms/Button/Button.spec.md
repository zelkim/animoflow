# Button

Runs an action, and guards against double clicks.

## Purpose
The only way to trigger an action with a text label.

## States
Primary, secondary, ghost, danger; hover, pressed, focus, disabled, busy. One primary button per view.

## Content
A verb and an object, such as "Save version". The label stays in place while busy, so the width never changes.

## Accessibility
Stays focusable while busy and is announced as busy. `type` is `button` unless set to `submit`.

## Not for
Going to another page. Use Link.
