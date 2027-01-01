import type { Course } from '../src/flowchart/engine/types';

/** A course for a test: `course('B', '1-2', { pre: ['A'] })` is B in year 1, term 2. */
export function course(code: string, when: string | string[] | null, rest: Partial<Course> = {}): Course {
  const terms = [when ?? []].flat().map((t) => {
    const [year = 0, term = 0] = t.split('-').map(Number);
    return { year, term, academicYear: `${2022 + year}-${2023 + year}` };
  });
  return { code, title: `${code} title`, units: 3, terms, pre: [], softPre: [], coreq: [], preNotes: '', unitType: 'academic', sharesUnitsWith: [], ...rest };
}
export const checklist = (...courses: Course[]) => ({ program: 'TEST', batchId: '123', courses });
