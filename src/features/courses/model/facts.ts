import type { Checklist } from '@/flowchart/engine';
import type { ApiCourse } from '@/shared/animoapi';

export interface Used {
  program: string;
  /** Without "Bachelor of Science in". */
  name: string;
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
  /** Such as "from ID 119 to ID 125". */
  span: string;
  /** Codes it had before, codes that replaced it, and codes with the same name that are in use beside it. */
  former: Link[];
  later: Link[];
  related: Link[];
  programs: Used[];
}
/** animoAPI starts here. What its first checklists have may be older. */
const OLDEST = '115';
const newestFirst = (a: string, b: string) => Number(b) - Number(a);

export function factsOf({ code, variants }: ApiCourse): Facts {
  const newest = (v: ApiCourse['variants'][number]) => Math.max(0, ...v.usedBy.flatMap((u) => u.batchIds.map(Number)));
  const sorted = variants.toSorted((a, b) => newest(b) - newest(a));
  const ids = new Map<string, Set<string>>();
  for (const { program, batchIds } of variants.flatMap((v) => v.usedBy)) ids.set(program, new Set([...(ids.get(program) ?? []), ...batchIds]));
  const programs = [...ids].map(([program, all]): Used => ({ program, name: '', ids: [...all].sort(newestFirst) }));
  const first = programs.flatMap((p) => p.ids).sort(newestFirst).at(-1) ?? OLDEST;
  const title = sorted[0]?.title ?? '';
  return {
    code,
    title,
    otherTitles: [...new Set(sorted.map((v) => v.title))].filter((t) => t && t !== title),
    units: sorted[0]?.units ?? null,
    nonAcademic: sorted[0]?.unitType === 'non-academic',
    firstId: first === OLDEST ? null : first,
    span: '', former: [], later: [], related: [],
    programs: programs.sort((a, b) => newestFirst(a.ids[0] ?? '', b.ids[0] ?? '') || a.program.localeCompare(b.program)),
  };
}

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
export function placeIn({ courses }: Checklist, code: string): Place | null {
  const course = courses.find((c) => c.code === code);
  if (!course) return null;
  const titles = new Map(courses.map((c) => [c.code, c.title]));
  const link = (other: string): Link => ({ code: other, title: titles.get(other) ?? '' });
  const opens = courses.filter((c) => c.pre.includes(code));
  return {
    when: course.terms.map((t) => `Year ${t.year}, Term ${t.term}`),
    hard: course.pre.map(link),
    soft: course.softPre.filter((c) => !course.pre.includes(c)).map(link),
    together: course.coreq.map(link),
    notes: course.preNotes,
    opens: opens.map((c) => link(c.code)),
    opensSoft: courses.filter((c) => c.softPre.includes(code) && !opens.includes(c)).map((c) => link(c.code)),
  };
}
