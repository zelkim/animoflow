import { fingerprint, type Course } from '@/flowchart/engine';
import type { FlowchartDocument } from '@/shared/submission';

/** A flowchart being made or corrected. */
export interface Draft extends FlowchartDocument {
  id: string;
  updatedAt: string;
  /** What it started from. null for a new one. */
  original: Course[] | null;
}
export type Relation = 'pre' | 'softPre' | 'coreq' | 'sharesUnitsWith';
type Term = { year: number; term: number };
const RELATIONS: Relation[] = ['pre', 'softPre', 'coreq', 'sharesUnitsWith'];
/** True for both courses, so both list it. */
const MUTUAL: Relation[] = ['coreq', 'sharesUnitsWith'];
const same = (a: Term, b: Term) => a.year === b.year && a.term === b.term;

/** ID 123 started in 2023. */
const schoolYear = (batchId: string, year: number) => `${1899 + Number(batchId) + year}-${1900 + Number(batchId) + year}`;
const dated = (d: Draft, { year, term }: Term) => ({ year, term, academicYear: schoolYear(d.batchId, year) });
const cleanCode = (code: string) => code.trim().toUpperCase();

export function newDraft(program: string, batchId: string, from: { programName: string; college: string; courses: Course[] } | null): Draft {
  return { id: crypto.randomUUID(), updatedAt: '', program, batchId, programName: from?.programName ?? '', college: from?.college ?? '', courses: from?.courses ?? [], original: from?.courses ?? null };
}
export const baseOf = (d: Draft) => (d.original ? fingerprint(d.original) : '');

const each = (d: Draft, edit: (c: Course) => Course): Draft => ({ ...d, courses: d.courses.map(edit) });
export const updateCourse = (d: Draft, code: string, change: Partial<Omit<Course, 'code'>>): Draft => each(d, (c) => (c.code === code ? { ...c, ...change } : c));

export function addCourse(d: Draft): { draft: Draft; code: string } {
  const taken = new Set(d.courses.map((c) => c.code));
  let n = 1;
  while (taken.has(`NEW${n}`)) n++;
  const code = `NEW${n}`;
  const course: Course = { code, title: '', units: 3, unitType: 'academic', sharesUnitsWith: [], terms: [dated(d, { year: 1, term: 1 })], pre: [], softPre: [], coreq: [], preNotes: '' };
  return { draft: { ...d, courses: [...d.courses, course] }, code };
}

/** What is wrong with a new code for a course, or null. */
export function codeProblem(d: Draft, code: string, to: string): string | null {
  const next = cleanCode(to);
  if (!next) return 'Enter the code printed on the checklist.';
  if (next !== code && d.courses.some((c) => c.code === next)) return `${next} is already in this flowchart.`;
  return /^[\p{L}\p{N} .\-/&()]+$/u.test(next) ? null : 'Use only letters, numbers, spaces and . - / & ( )';
}
/** Everything that names the course follows along. */
export function renameCourse(d: Draft, code: string, to: string): Draft {
  const next = cleanCode(to);
  const follow = (codes: string[]) => codes.map((c) => (c === code ? next : c));
  return each(d, (c) => ({ ...c, code: c.code === code ? next : c.code, pre: follow(c.pre), softPre: follow(c.softPre), coreq: follow(c.coreq), sharesUnitsWith: follow(c.sharesUnitsWith) }));
}
export function removeCourse(d: Draft, code: string): Draft {
  const without = (codes: string[]) => codes.filter((c) => c !== code);
  return { ...d, courses: d.courses.filter((c) => c.code !== code).map((c) => ({ ...c, pre: without(c.pre), softPre: without(c.softPre), coreq: without(c.coreq), sharesUnitsWith: without(c.sharesUnitsWith) })) };
}

export function unrelate(d: Draft, code: string, relation: Relation, other: string): Draft {
  const drop = (c: Course, x: string): Course => ({ ...c, [relation]: c[relation].filter((y) => y !== x) });
  return each(d, (c) => (c.code === code ? drop(c, other) : c.code === other && MUTUAL.includes(relation) ? drop(c, code) : c));
}
/** Two courses have one relation at a time, so a new one replaces the one before. */
export function relate(d: Draft, code: string, relation: Relation, other: string): Draft {
  if (code === other) return d;
  const clear = RELATIONS.reduce((draft, r) => unrelate(draft, code, r, other), d);
  const link = (c: Course, x: string): Course => ({ ...c, [relation]: [...c[relation], x] });
  return each(clear, (c) => (c.code === code ? link(c, other) : c.code === other && MUTUAL.includes(relation) ? link(c, code) : c));
}

/** A course can be printed in two terms. Taking away the first takes away both. */
export function setTerm(d: Draft, code: string, copy: 0 | 1, to: Term | null): Draft {
  return each(d, (c) => {
    if (c.code !== code) return c;
    const other = c.terms[1 - copy];
    if (!to) return { ...c, terms: copy ? c.terms.slice(0, 1) : [] };
    const next = dated(d, to);
    if (!other || same(other, next)) return { ...c, terms: [next] };
    return { ...c, terms: copy ? [other, next] : [next, other] };
  });
}
/** Moves one box of the chart. The second box of a course has the key CODE#2. */
export function moveCourse(d: Draft, key: string, to: Term): Draft {
  const first = d.courses.some((c) => c.code === key);
  return setTerm(d, first ? key : key.replace(/#2$/, ''), first ? 0 : 1, to);
}

/** Text to units: null when blank, undefined when it cannot be right. */
export function parseUnits(text: string): number | null | undefined {
  if (!text.trim()) return null;
  const units = Number(text);
  return units >= 0 && units <= 30 ? units : undefined;
}
