import { addUp } from './units';
import type { Box, Checklist, Column, Course, Flowchart, Link, Unlinked } from './types';

const TERMS_PER_YEAR = 3;
const INCOMPLETE_BELOW = 0.4;

/** "2023-2024" moved by a number of years. */
export const shiftYear = (academicYear: string, by: number) => academicYear.replace(/\d+/g, (y) => String(Number(y) + by));

/** Turns a checklist into columns, boxes and links. Decides nothing about positions. */
export function normalize({ courses, termTotals }: Checklist): Flowchart {
  const scheduled = courses.filter((c) => c.terms.length > 0);
  const options = courses.filter((c) => c.terms.length === 0);
  const ordinal = (t: { year: number; term: number }) => (t.year - 1) * TERMS_PER_YEAR + t.term - 1;

  const all = scheduled.flatMap((c) => c.terms);
  if (!all.length) return { columns: [], boxes: [], links: [], options, incomplete: options.length > 0 };
  const first = Math.min(...all.map(ordinal));
  const last = Math.max(...all.map(ordinal));
  const dated = all.find((t) => t.academicYear);

  const columns: Column[] = Array.from({ length: last - first + 1 }, (_, i) => {
    const year = Math.floor((first + i) / TERMS_PER_YEAR) + 1;
    const term = ((first + i) % TERMS_PER_YEAR) + 1;
    const here = scheduled.filter((c) => c.terms.some((t) => t.year === year && t.term === term));
    const printed = termTotals?.find((t) => t.year === year && t.term === term);
    return {
      year,
      term,
      academicYear: dated?.academicYear ? shiftYear(dated.academicYear, year - dated.year) : null,
      ...(printed ? { units: printed.academicUnits, nonAcademicUnits: printed.nonAcademicUnits } : addUp(here)),
      count: here.length,
    };
  });

  const inOptions = new Set(options.map((c) => c.code));
  const copies = new Map<string, Box[]>();
  const boxes = scheduled.flatMap((course) => {
    const placed = course.terms.map((t, i): Box => ({ key: i ? `${course.code}#${i + 1}` : course.code, moved: false, id: `${course.code}@${t.year}-${t.term}`, code: course.code, column: ordinal(t) - first, course, unlinked: [] }));
    copies.set(course.code, placed.toSorted((a, b) => a.column - b.column));
    return placed;
  });

  const links: Link[] = [];
  for (const box of boxes) {
    for (const [code, kind] of prerequisites(box.course)) {
      const from = nearest(copies.get(code) ?? [], box);
      if (!from) {
        box.unlinked.push({ code, reason: inOptions.has(code) ? 'option' : 'missing' } satisfies Unlinked);
        continue;
      }
      const direction = from.column < box.column ? 'forward' : from.column === box.column ? 'same' : 'back';
      links.push({ id: `${from.id}>${box.id}`, from: from.id, to: box.id, kind, direction });
    }
  }
  return { columns, boxes, links, options, incomplete: scheduled.length / courses.length < INCOMPLETE_BELOW };
}

/** Each prerequisite once. A course listed as both hard and soft counts as hard. */
function prerequisites(course: Course): Map<string, Link['kind']> {
  const kinds = new Map<string, Link['kind']>();
  for (const code of course.softPre) kinds.set(code, 'soft');
  for (const code of course.pre) kinds.set(code, 'hard');
  kinds.delete(course.code);
  return new Map([...course.pre, ...course.softPre].filter((c) => kinds.has(c)).map((c) => [c, kinds.get(c) ?? 'hard']));
}

/** The copy a student would have taken: the latest earlier one, else the same term, else the first later one. */
function nearest(placed: Box[], target: Box) {
  return placed.findLast((b) => b.column < target.column) ?? placed.find((b) => b.column >= target.column);
}
