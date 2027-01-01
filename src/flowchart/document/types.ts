import type { Checklist, Moves, Point } from '../engine';
import type { Ink, PaperColor } from './palette';

/** In points, 72 to an inch, from the top left. Text sits on `y`. */
export type Shape =
  | { kind: 'text'; x: number; y: number; text: string; size: number; bold: boolean; color: Ink; align: 'left' | 'center' | 'right' }
  | { kind: 'box'; x: number; y: number; width: number; height: number; fill?: Ink; stroke?: Ink; radius?: number }
  | { kind: 'line'; points: Point[]; color: Ink; width: number; dotted?: boolean }
  | { kind: 'head'; points: Point[]; color: Ink };
export interface Page {
  width: number;
  height: number;
  shapes: Shape[];
}

export const PAPERS = { long: { width: 1008, height: 612 }, a4: { width: 842, height: 595 } } as const;
export type Paper = keyof typeof PAPERS;

export interface PaperGrades {
  /** As written, by box key. */
  courses: Record<string, string>;
  /** The GPA by "year-term". */
  terms: Record<string, string>;
  /** Such as "45 of 173 units passed, GPA 3.063". */
  summary: string;
}
export interface PaperInput {
  checklist: Checklist;
  programName: string | null;
  moves?: Moves;
  /** By box key. */
  colors?: Record<string, PaperColor>;
  /** What the grades color, by box key. Only shown together with the grades. */
  gradeColors?: Record<string, PaperColor>;
  grades?: PaperGrades;
  /** Made from nothing by a student, not from a real program. */
  own?: boolean;
  /** As printed in the footer. */
  date: string;
}
export interface PaperChoices {
  flowchart: boolean;
  checklist: boolean;
  colors: boolean;
  grades: boolean;
  paper: Paper;
}
/** No text on a page is smaller than this. */
export const SMALLEST = 6;
