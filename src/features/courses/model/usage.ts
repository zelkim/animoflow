import type { ApiCourse } from '@/shared/animoapi';
import { formatIds, formatUnits } from '@/shared/format';
import type { Used } from './facts';

/** A program, and the year and term it takes the course. */
export interface Taking extends Used {
  when: string;
}
const NO_TERM = 'No fixed term';

/** When each program takes it, by its newest ID: that is what students can still follow. */
function termsOf({ variants }: ApiCourse): Map<string, string> {
  const uses = variants.flatMap((v) => v.usedBy);
  const newest = new Map<string, number>();
  for (const { program, batchIds } of uses) newest.set(program, Math.max(newest.get(program) ?? 0, ...batchIds.map(Number)));
  return new Map([...newest].map(([program, id]) => {
    const terms = uses.filter((u) => u.program === program && u.batchIds.includes(String(id))).flatMap((u) => u.terms).map((t) => `Year ${t.year}, Term ${t.term}`);
    return [program, [...new Set(terms)].sort().join(' and ') || NO_TERM];
  }));
}

/** One answer for all programs. */
export function takenOf(course: ApiCourse): string {
  const all = [...termsOf(course).values()];
  const count = (when: string) => all.filter((w) => w === when).length;
  const most = all.toSorted((a, b) => count(b) - count(a))[0] ?? '';
  if (count(most) === all.length) return most;
  return count(most) * 2 >= all.length ? `Usually ${most === NO_TERM ? 'no fixed term' : most}` : 'Varies by program';
}

/** Programs under their college, the college with the most first. */
export function byCollege(course: ApiCourse, programs: readonly Used[]): { college: string; programs: Taking[] }[] {
  const when = termsOf(course);
  const college = new Map(course.programs.map((p) => [p.program, p.college]));
  const groups = Map.groupBy(programs, (p) => college.get(p.program) ?? '');
  return [...groups]
    .map(([name, own]) => ({ college: name, programs: own.map((p) => ({ ...p, when: when.get(p.program) ?? NO_TERM })) }))
    .sort((a, b) => b.programs.length - a.programs.length);
}

/** Units it had on older checklists, or in other programs. Empty when they never differ. */
export const otherUnits = ({ allUnits }: ApiCourse): string =>
  allUnits.slice(1).map((u) => `${formatUnits(u.units, u.unitType === 'non-academic')} on ID ${formatIds(u.batchIds)}`).join(', ');

/** Courses someone can take instead of it. */
export const eitherOf = ({ variants }: ApiCourse): string[] => [...new Set(variants.flatMap((v) => v.sharesUnitsWith))];
