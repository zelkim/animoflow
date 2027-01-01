import type { Box, Column, Course } from './types';

/** A finished scene has these, and so does a chart that is not laid out yet. */
interface Source {
  columns: Column[];
  boxes: Pick<Box, 'id' | 'key' | 'column' | 'course'>[];
  options: Course[];
}

/** What a course needs, as checklists print it: h passed first, s taken first, c taken together. */
export interface Requisite {
  kind: 'h' | 's' | 'c';
  codes: string[];
}
export interface ChecklistRow {
  /** The id and key of its box, or the code for an option. */
  id: string;
  key: string;
  course: Course;
  requisites: Requisite[];
}
interface Units {
  units: number;
  nonAcademicUnits: number;
}
export interface ChecklistTerm extends Units {
  year: number;
  term: number;
  rows: ChecklistRow[];
}
export interface ChecklistYear {
  year: number;
  academicYear: string | null;
  terms: ChecklistTerm[];
}
export interface ChecklistTable extends Units {
  years: ChecklistYear[];
  options: ChecklistRow[];
}
export const toChecklist = (_source: Source): ChecklistTable => ({ years: [], options: [], units: 0, nonAcademicUnits: 0 });
