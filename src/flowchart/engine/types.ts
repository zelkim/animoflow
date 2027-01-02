/** One course as animoAPI returns it. Only what the engine reads. */
export interface Course {
  code: string;
  title: string;
  units: number | null;
  terms: { year: number; term: number; academicYear?: string | undefined }[];
  pre: string[];
  softPre: string[];
  coreq: string[];
  preNotes: string;
  /** `optional` is left out of printed totals. null: the checklist prints no units. */
  unitType: 'academic' | 'non-academic' | 'optional' | null;
  /** Courses in the same units cell: a choice, so their units count once. */
  sharesUnitsWith: string[];
}
/** The units printed under a term: 17(3) is 17 academic and 3 non-academic. */
export interface TermTotal {
  year: number;
  term: number;
  academicUnits: number;
  nonAcademicUnits: number;
}
export interface Checklist {
  program: string;
  batchId: string;
  courses: Course[];
  /** Left out, the totals are added up from the courses. */
  termTotals?: TermTotal[] | undefined;
}

/** One term of the chart. Every term from the first to the last has a column, even with no courses. */
export interface Column {
  year: number;
  term: number;
  academicYear: string | null;
  /** Academic units only. */
  units: number;
  nonAcademicUnits: number;
  count: number;
}
/** A prerequisite with no box to draw an arrow from. */
export interface Unlinked {
  code: string;
  /** `option`: it is in the option lists. `missing`: the checklist names it but does not list it. */
  reason: 'option' | 'missing';
}
/** One course in one term. A course printed twice has two boxes, so the id carries the term. */
export interface Box {
  id: string;
  /** The code, or `CODE#2` for a second copy. Unlike the id, it survives when the checklist moves a course to another term. */
  key: string;
  code: string;
  column: number;
  course: Course;
  unlinked: Unlinked[];
  /** Someone put it somewhere else than the checklist does. */
  moved: boolean;
}
export interface Link {
  id: string;
  from: string;
  to: string;
  kind: 'hard' | 'soft';
  /** `same` and `back` are printed that way. They are drawn as printed and flagged, never fixed. */
  direction: 'forward' | 'same' | 'back';
}
export interface Flowchart {
  columns: Column[];
  boxes: Box[];
  links: Link[];
  /** Courses with no term: electives and the choices behind placeholders such as LCC..01. */
  options: Course[];
  /** Most courses have no term, so the source was not fully readable. */
  incomplete: boolean;
}

export interface Point {
  x: number;
  y: number;
}
export interface PlacedColumn extends Column {
  x: number;
  width: number;
}
export interface PlacedBox extends Box, Point {
  row: number;
}
export interface Line extends Link {
  points: Point[];
}
/** Where someone put a course in their own version. Rows count from 0. */
export interface Cell {
  year: number;
  term: number;
  row: number;
}
/** Moved courses, by box key. */
export type Moves = Record<string, Cell>;
export interface LayoutOptions {
  moves?: Moves;
  /** Adds a year of empty terms and an empty row, to have somewhere to move courses to. */
  editing?: boolean;
  /** Smaller gaps, and no room for headers, to fit a printed page. */
  paper?: boolean;
}

/** Everything needed to draw the chart. Plain numbers, no library types. */
export interface Scene {
  width: number;
  height: number;
  columns: PlacedColumn[];
  boxes: PlacedBox[];
  lines: Line[];
  /** The top of every row. */
  rows: number[];
  options: Course[];
  incomplete: boolean;
}
