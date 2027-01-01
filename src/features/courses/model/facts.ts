import type { Checklist } from '@/flowchart/engine';
import type { ApiCourse } from '@/shared/animoapi';

export interface Used {
  program: string;
  /** Newest first. */
  ids: string[];
}
export interface Facts {
  code: string;
  title: string;
  /** Other names it is printed under. */
  otherTitles: string[];
  units: number | null;
  nonAcademic: boolean;
  /** The first ID number that has it. null when that is our oldest, because it may be older still. */
  firstId: string | null;
  programs: Used[];
}
export const factsOf = (course: ApiCourse): Facts => ({ code: course.code, title: '', otherTitles: [], units: null, nonAcademic: false, firstId: null, programs: [] });

export interface Link {
  code: string;
  title: string;
}
export interface Place {
  /** Such as "Year 1, Term 2". */
  when: string[];
  hard: Link[];
  soft: Link[];
  together: Link[];
  notes: string;
  /** Courses that need it: passed, or only taken. */
  opens: Link[];
  opensSoft: Link[];
}
/** What a course needs and leads to in one program. null when the checklist does not have it. */
export const placeIn = (_checklist: Checklist, _code: string): Place | null => null;
