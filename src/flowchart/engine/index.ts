import { normalize } from './normalize';
import { place } from './place';
import { route } from './route';
import type { Checklist, Scene } from './types';

export { related } from './related';
export { BOX, HEADER } from './size';
export type { Checklist, Course, Line, Link, PlacedBox, PlacedColumn, Point, Scene, Unlinked } from './types';

/** animoAPI checklist in, drawable scene out. The same input always gives the same scene. */
export function layout(checklist: Checklist): Scene {
  const chart = normalize(checklist);
  return route(chart, place(chart));
}
