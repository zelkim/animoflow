import { normalize } from './normalize';
import { place } from './place';
import { route } from './route';
import { rearrange } from './rearrange';
import type { Checklist, LayoutOptions, Scene } from './types';

export { related } from './related';
export { BOX, HEADER } from './size';
export { cellAt, freeRow } from './cells';
export type { Cell, Checklist, Course, Line, Link, LayoutOptions, Moves, PlacedBox, PlacedColumn, Point, Scene, Unlinked } from './types';

/** animoAPI checklist in, drawable scene out. The same input always gives the same scene. */
export function layout(checklist: Checklist, { moves = {}, editing = false }: LayoutOptions = {}): Scene {
  const official = normalize(checklist);
  const { chart, rows } = rearrange(official, place(official), moves, editing ? 3 : 0);
  return route(chart, rows, editing ? 1 : 0);
}
