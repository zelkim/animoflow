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
const without = (codes: string[], ...others: string[][]) => codes.filter((c) => !others.some((o) => o.includes(c)));
function requisites({ pre, softPre, coreq }: Course): Requisite[] {
  const all: Requisite[] = [{ kind: 'h', codes: pre }, { kind: 's', codes: without(softPre, pre) }, { kind: 'c', codes: without(coreq, pre, softPre) }];
  return all.filter((r) => r.codes.length > 0);
}

/** The second half of an official program document: a table per term. Made from the chart, so moved courses follow. */
export function toChecklist({ columns, boxes, options }: Source): ChecklistTable {
  const years = new Map<number, ChecklistYear>();
  const total = { units: 0, nonAcademicUnits: 0 };
  columns.forEach(({ year, term, academicYear, units, nonAcademicUnits }, i) => {
    const rows = boxes.filter((b) => b.column === i).map(({ id, key, course }) => ({ id, key, course, requisites: requisites(course) }));
    if (!rows.length) return;
    const into = years.get(year) ?? { year, academicYear, terms: [] };
    into.terms.push({ year, term, units, nonAcademicUnits, rows });
    years.set(year, into);
    total.units += units;
    total.nonAcademicUnits += nonAcademicUnits;
  });
  return { ...total, years: [...years.values()], options: options.map((course) => ({ id: course.code, key: course.code, course, requisites: requisites(course) })) };
}
