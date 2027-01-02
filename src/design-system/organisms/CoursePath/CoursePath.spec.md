# CoursePath

What comes before a course and after it, as a small flowchart.

## Purpose
Shows one course and its direct neighbors on an ordinary page. The flowchart canvas shows a whole program, has to be moved around, and needs a fixed size.

## States
Courses on both sides, on one, or on none (says why). Solid arrows: has to be passed. Dotted: only has to be taken. With courses of the same term under the middle one. Long sides start with a few and a View more button.

## Content
Code, units and name of each course, and one small line of detail. Names wrap under their box. The legend only explains arrows that are there.

## Accessibility
Two named regions with lists. Each item says in words what its arrow means. Arrows are hidden from screen readers. In a narrow space it runs from top to bottom, in the same order, and says in words which courses only have to be taken.

## Not for
A whole program. Use the flowchart. Courses without an order. Use a list of CourseBox.

## Inspiration
HeroUI has nothing like it. The boxes are CourseBox, and arrows look like those of our flowchart.
