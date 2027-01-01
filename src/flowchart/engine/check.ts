import type { Course } from './types';
/** Something that has to be fixed before a flowchart can be submitted. `code` is the course to open, if there is one. */
export interface Problem { code: string | null; text: string }
export const findProblems = (_courses: Course[]): Problem[] => [];
