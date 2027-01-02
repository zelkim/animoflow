import type { Checklist } from '@/flowchart/engine';
import type { ApiCourse } from '@/shared/animoapi';

export interface Used {
  program: string;
  /** Without "Bachelor of Science in". */
  name: string;
  /** Newest first. */
  ids: string[];
}
/** A course in a list. Units are undefined while animoAPI does not send them, and null when none are printed. */
export interface Linked extends Link {
  units?: number | null | undefined;
  nonAcademic: boolean;
}
export interface Opened extends Linked {
  programCount: number;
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
  /** Courses that need it in some program: passed, or only taken. */
  opens: Opened[];
  opensSoft: Opened[];
  /** Name and units of the courses it requires, by code. */
  about: Map<string, Linked>;
  programs: Used[];
}
/** animoAPI starts here. What its first checklists have may be older. */
const OLDEST = '115';
const newestFirst = (a: string, b: string) => Number(b) - Number(a);
/** Programs that still have the course first, then by code. */
const byNewest = <T extends { program: string; ids: string[] }>(programs: T[]): T[] =>
  programs.sort((a, b) => newestFirst(a.ids[0] ?? '', b.ids[0] ?? '') || a.program.localeCompare(b.program));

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
    opens: [], opensSoft: [], about: new Map(),
    programs: byNewest(programs.map((p): Used => ({ program: p.program, name: p.programName.replaceAll(/\bBachelor of (?:Arts|Science) in /g, ''), ids: p.batchIds.toSorted(newestFirst) }))),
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
export function versionsOf({ variants }: ApiCourse): Version[] {
  const found = new Map<string, { version: Omit<Version, 'programs'>; lists: number; used: Map<string, string[]> }>();
  for (const { pre, softPre, coreq, preNotes, checklistCount, usedBy } of variants) {
    const version = { hard: pre, soft: softPre.filter((c) => !pre.includes(c)), together: coreq, notes: preNotes };
    const key = JSON.stringify([version.hard.toSorted(), version.soft.toSorted(), version.together.toSorted(), version.notes]);
    const same = found.get(key) ?? { version, lists: 0, used: new Map<string, string[]>() };
    same.lists += checklistCount;
    for (const { program, batchIds } of usedBy) same.used.set(program, [...(same.used.get(program) ?? []), ...batchIds]);
    found.set(key, same);
  }
  return [...found.values()]
    .sort((a, b) => b.lists - a.lists)
    .map(({ version, used }) => ({ ...version, programs: byNewest([...used].map(([program, ids]) => ({ program, ids: [...new Set(ids)].sort(newestFirst) }))) }));
}

export interface Place {
  /** Such as "Year 1, Term 2". */
  when: string[];
  /** Courses that need it: passed, or only taken. */
  opens: Link[];
  opensSoft: Link[];
}
/** When a course is taken in one program, and what it leads to there. null when the checklist does not have it. */
export function placeIn({ courses }: Checklist, code: string): Place | null {
  const course = courses.find((c) => c.code === code);
  if (!course) return null;
  const titles = new Map(courses.map((c) => [c.code, c.title]));
  const link = (other: string): Link => ({ code: other, title: titles.get(other) ?? '' });
  const opens = courses.filter((c) => c.pre.includes(code));
  return {
    when: course.terms.map((t) => `Year ${t.year}, Term ${t.term}`),
    opens: opens.map((c) => link(c.code)),
    opensSoft: courses.filter((c) => c.softPre.includes(code) && !opens.includes(c)).map((c) => link(c.code)),
  };
}
