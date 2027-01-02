# CourseBox

One course, on a flowchart or in a list: code and units.

## Purpose
The node of every flowchart. In lists it looks the same, so people recognize a course anywhere.

## States
Plain, in one of eight colors, with a personal note, selectable, dimmed (while another course's chain is followed), selected (green line and tint), with a printed requirement, units not set, non-academic, units unknown (no units part). In a list it can be a link.

## Content
A hairline separates the units. One fixed size (9 by 2.25 rem), because the layout engine never measures. Codes over 10 characters take two small lines, breaking after a slash, so every real code is readable. Missing units show "not set". Non-academic units are in parentheses.

## Accessibility
When selectable it is a button, and with `href` a link, that reads out code, title, units, requirement, color and personal note.

## Not for
Long names: the box only fits the code. Put the name beside it, and the whole row in a Link.
