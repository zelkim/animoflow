import type { Column, Course } from './types';

/** Adds up a term the way the checklists print it: optional courses left out, a choice between courses counted once. */
export function addUp(courses: Course[]): Pick<Column, 'units' | 'nonAcademicUnits'> {
  const counted = new Set<string>();
  const total = { units: 0, nonAcademicUnits: 0 };
  for (const course of courses) {
    if (course.sharesUnitsWith.some((code) => counted.has(code))) continue;
    counted.add(course.code);
    if (course.unitType === 'academic') total.units += course.units ?? 0;
    if (course.unitType === 'non-academic') total.nonAcademicUnits += course.units ?? 0;
  }
  return total;
}
