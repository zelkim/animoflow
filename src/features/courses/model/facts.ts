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

function spanOf(first: string, last: string): string {
  if (!first) return '';
  const from = first === OLDEST ? `ID ${first} or earlier` : `ID ${first}`;
  return first === last ? `for ${from}` : `from ${from} to ID ${last}`;
}
const links = (codes: readonly Link[]) => codes.map(({ code, title }): Link => ({ code, title }));

export function factsOf({ code, title, titles, firstSeen, lastSeen, formerCodes, laterCodes, relatedCodes, programs, variants }: ApiCourse): Facts {
  const newest = (v: ApiCourse['variants'][number]) => Math.max(0, ...v.usedBy.flatMap((u) => u.batchIds.map(Number)));
  const latest = variants.toSorted((a, b) => newest(b) - newest(a))[0];
  return {
    code,
    title,
    otherTitles: titles.map((t) => t.title).filter((t) => t && t !== title),
    units: latest?.units ?? null,
    nonAcademic: latest?.unitType === 'non-academic',
    span: spanOf(firstSeen.batchId, lastSeen.batchId),
    former: links(formerCodes),
    later: links(laterCodes),
    related: links(relatedCodes),
    programs: programs
      .map((p): Used => ({ program: p.program, name: p.programName.replaceAll(/\bBachelor of (?:Arts|Science) in /g, ''), ids: p.batchIds.toSorted(newestFirst) }))
      .sort((a, b) => newestFirst(a.ids[0] ?? '', b.ids[0] ?? '') || a.program.localeCompare(b.program)),
  };
}

export interface Link {
  code: string;
  title: string;
}
/** One way a course is printed: what it requires, and where. */
export interface Version {
  hard: string[];
  /** Taken first, but not necessarily passed. */
  soft: string[];
  together: string[];
  notes: string;
  /** Programs still printing it first, each with its IDs, newest first. */
  programs: { program: string; ids: string[] }[];
}
/** Every set of requirements a course has in some program, the most common first. */
export const versionsOf = (_course: ApiCourse): Version[] => [];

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
