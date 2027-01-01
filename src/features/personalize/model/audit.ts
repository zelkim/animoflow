import { addUp, type Course, type Scene } from '@/flowchart/engine';
import type { Grade } from '@/shared/grades';
import type { Version } from './version';

interface Units {
  units: number;
  nonAcademicUnits: number;
}
export interface Audit {
  /** Courses with any grade. */
  graded: number;
  passed: Units;
  total: Units;
  /** null while no course has a number. */
  gpa: number | null;
  /** By "year-term". Only terms with a number. */
  terms: Record<string, number>;
}
interface Graded {
  course: Course;
  grade: Grade;
}

const isPassed = (grade: Grade) => grade === 'P' || Number(grade) >= 1;

/** The average of the numbers, weighted by units. Letters and non-academic courses do not count. */
function average(all: Graded[]): number | null {
  const counted = all.filter(({ course, grade }) => course.unitType === 'academic' && course.units && !Number.isNaN(Number(grade)));
  const units = counted.reduce((sum, { course }) => sum + (course.units ?? 0), 0);
  return units ? counted.reduce((sum, { course, grade }) => sum + (course.units ?? 0) * Number(grade), 0) / units : null;
}

/** What a student's own grades add up to. An estimate: only the university keeps the real record. */
export function audit({ columns, boxes }: Pick<Scene, 'columns' | 'boxes'>, { changes }: Version): Audit {
  const courses = new Map(boxes.map((b) => [b.course.code, b.course]));
  const latest = new Map<string, Graded>();
  const byColumn = columns.map((): Graded[] => []);
  for (const { key, course, column } of boxes.toSorted((a, b) => a.column - b.column)) {
    const grade = changes[key]?.grade;
    if (!grade) continue;
    latest.set(course.code, { course, grade });
    byColumn[column]?.push({ course, grade });
  }
  const graded = [...latest.values()];
  return {
    graded: graded.length,
    passed: addUp(graded.filter((g) => isPassed(g.grade)).map((g) => g.course)),
    total: addUp([...courses.values()]),
    gpa: average(graded),
    terms: Object.fromEntries(columns.flatMap(({ year, term }, i) => {
      const gpa = average(byColumn[i] ?? []);
      return gpa === null ? [] : [[`${year}-${term}`, gpa]];
    })),
  };
}

export const formatGpa = (gpa: number) => gpa.toFixed(3);
