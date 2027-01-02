# AppHeader

App name, main links and page-wide buttons.

## Purpose
The same way around on every page.

## States
One link is current, or none. From tablets up the links stand beside the name. On phones they are a bar at the bottom, always in view, with an icon above each label.

## Content
At most four links, so each has room for a thumb. Labels are one or two words.

## Accessibility
The main navigation landmark, with the current page announced. AppShell keeps room for the bar, so it never covers the end of a page or something that has the focus.

## Not for
Links inside one page. Use the AppShell sidebar.

## Inspiration
HeroUI's `tabs` for the quiet current link. It has no bar for phones; ours takes its height and icon size from our own buttons.
