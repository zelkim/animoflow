# ShowMore

A list that shows its first few items, and the rest on request.

## Purpose
Keeps a page short when a list can be very long, while the most useful items are there at once. Disclosure hides everything until it is opened.

## States
Everything fits (no button), some hidden (a button with how many), all shown. As a list, a grid, or short texts side by side.

## Content
Put the most useful items first. The button always says the exact number, so nobody wonders whether something is missing. Items wrap.

## Accessibility
A list, named by `label` when the heading above does not say enough. After pressing the button, focus is on the first new item, because the button is gone.

## Not for
Results that are loaded page by page. Hiding something people must see, such as a warning.

## Inspiration
HeroUI has no such component. Its `button`, size sm, is used for "View more", and its `disclosure` shows the rest in place too. Left: closing it again, because nobody needs a long list to become short.
