import type { Course } from '@/flowchart/engine';
import type { FlowchartDocument } from '@/shared/submission';
/** A flowchart being made or corrected. `original` is what it started from, null for a new one. */
export interface Draft extends FlowchartDocument { id: string; updatedAt: string; original: Course[] | null }
export type Relation = 'pre' | 'softPre' | 'coreq' | 'sharesUnitsWith';
export const newDraft = (program: string, batchId: string, from: { programName: string; college: string; courses: Course[] } | null): Draft => ({ id: '', updatedAt: '', original: null, program, batchId, programName: from?.programName ?? '', college: '', courses: [] });
export const addCourse = (d: Draft): { draft: Draft; code: string } => ({ draft: d, code: '' });
export const updateCourse = (d: Draft, _code: string, _change: Partial<Omit<Course, 'code'>>): Draft => d;
export const renameCourse = (d: Draft, _code: string, _to: string): Draft => d;
export const removeCourse = (d: Draft, _code: string): Draft => d;
export const relate = (d: Draft, _code: string, _relation: Relation, _other: string): Draft => d;
export const unrelate = (d: Draft, _code: string, _relation: Relation, _other: string): Draft => d;
export const moveCourse = (d: Draft, _key: string, _to: { year: number; term: number }): Draft => d;
export const setTerm = (d: Draft, _code: string, _copy: 0 | 1, _to: { year: number; term: number } | null): Draft => d;
export const codeProblem = (_d: Draft, _code: string, _to: string): string | null => null;
export const parseUnits = (_text: string): number | null | undefined => undefined;
