# CourseTable

The courses of one term as a table.

## Purpose
The checklist half of an official program document. The same courses as on the flowchart, with their full names.

## States
Plain, selectable, with a picked course, with colors and notes, with one more column such as grades, with or without a total.

## Content
Code, name and units. What a course needs is under its name, as checklists write it: `h:` passed first, `s:` taken first, `c:` taken together. Names wrap. Missing names and units say so.

## Accessibility
A real table, named after its term. Codes are row headers and, when selectable, buttons. A color is also said in words.

## Not for
Any other table. Add one when it is needed.

## Inspiration
HeroUI `table`, secondary. Taken: a filled header with rounded ends, hairlines between rows, a row that lights up under the pointer. Left: sorting and selecting several, because the order is the one the checklist prints.
