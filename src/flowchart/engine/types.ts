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
}
export interface Checklist {
  program: string;
  batchId: string;
  courses: Course[];
}

/** One term of the chart. Every term from the first to the last has a column, even with no courses. */
export interface Column {
  year: number;
  term: number;
  academicYear: string | null;
  units: number;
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
  code: string;
  column: number;
  course: Course;
  unlinked: Unlinked[];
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
/** Everything needed to draw the chart. Plain numbers, no library types. */
export interface Scene {
  width: number;
  height: number;
  columns: PlacedColumn[];
  boxes: PlacedBox[];
  lines: Line[];
  options: Course[];
  incomplete: boolean;
}
