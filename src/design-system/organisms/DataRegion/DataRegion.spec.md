# DataRegion

The only way to show fetched data. Handles loading, empty, error and refresh.

## Purpose
Makes the five states impossible to forget: loading, empty, failed, refreshing, loaded.

## States
Loading: nothing for 500 ms, then the skeleton for at least 200 ms. Empty. Failed first load. Refreshing: rows stay, dimmed. Failed refresh: rows stay, with a notice. Loaded.

## Content
`null` means not loaded yet. An empty list means there are none. Never turn a failure into an empty list.

## Accessibility
Announced as busy while loading or refreshing.

## Not for
Data that is already on the page.
