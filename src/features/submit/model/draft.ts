import { fingerprint, type Course } from '@/flowchart/engine';

// The rules for editing courses are the same for every flowchart a person makes.
export { addCourse, codeProblem, moveCourse, parseUnits, relate, removeCourse, renameCourse, setTerm, unrelate, updateCourse, type Relation } from '@/flowchart/engine';
import type { FlowchartDocument } from '@/shared/submission';

/** A flowchart being made or corrected. */
export interface Draft extends FlowchartDocument {
  id: string;
  updatedAt: string;
  /** What it started from. null for a new one. */
  original: Course[] | null;
}

export function newDraft(program: string, batchId: string, from: { programName: string; college: string; courses: Course[] } | null): Draft {
  return { id: crypto.randomUUID(), updatedAt: '', program, batchId, programName: from?.programName ?? '', college: from?.college ?? '', courses: from?.courses ?? [], original: from?.courses ?? null };
}
export const baseOf = (d: Draft) => (d.original ? fingerprint(d.original) : '');
