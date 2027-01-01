import { normalize } from './normalize';
import { place } from './place';
import { route } from './route';
import { rearrange } from './rearrange';
import { PAPER, SCREEN } from './size';
import type { Checklist, Course, LayoutOptions, Scene, TermTotal } from './types';

export { related } from './related';
export { BOX, HEADER, PAPER_BOX } from './size';
export { findCircles, findProblems, type Problem } from './check';
export { compare, fingerprint, type Changed, type Comparison } from './compare';
export { toChecklist, type ChecklistRow, type ChecklistTable, type ChecklistTerm, type ChecklistYear, type Requisite } from './checklist';
export { cellAt, freeRow } from './cells';
export type { Cell, Checklist, Course, Line, Link, LayoutOptions, Moves, PlacedBox, PlacedColumn, Point, Scene, TermTotal, Unlinked } from './types';

/** animoAPI checklist in, drawable scene out. The same input always gives the same scene. */
export function layout(checklist: Checklist, { moves = {}, editing = false, paper = false }: LayoutOptions = {}): Scene {
  const official = normalize(checklist);
  const { chart, rows } = rearrange(official, place(official), moves, editing ? 3 : 0);
  return route(chart, rows, editing ? 1 : 0, paper ? PAPER : SCREEN);
}

/** The totals animoAPI would print for these courses. */
export function termTotals(courses: Course[]) {
  return normalize({ program: '', batchId: '', courses }).columns
    .filter((c) => c.count > 0)
    .map(({ year, term, units, nonAcademicUnits }): TermTotal => ({ year, term, academicUnits: units, nonAcademicUnits }));
}
export { addUp } from './units';
export { addCourse, codeProblem, moveCourse, parseUnits, relate, removeCourse, renameCourse, setTerm, unrelate, updateCourse, type Editable, type Relation } from './edit';
