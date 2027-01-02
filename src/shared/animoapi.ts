import { z } from 'zod';

/** Docs: https://docs.animo.li. One request gets a whole checklist, so the 120 a minute limit is far away. */
const API_URL: string = import.meta.env.PUBLIC_API_URL ?? 'https://api.animo.li';

const Programs = z.object({ items: z.array(z.object({ program: z.string(), name: z.string(), shortName: z.string(), college: z.string(), batchIds: z.array(z.string()) })) });
export const Checklist = z.object({
  program: z.string(),
  programName: z.string(),
  batchId: z.string(),
  college: z.string(),
  readMethod: z.string(),
  /** As printed. Use these, not a sum: some courses share one units cell. */
  termTotals: z.array(z.object({ year: z.number(), term: z.number(), academicYear: z.string().optional(), academicUnits: z.number(), nonAcademicUnits: z.number() })),
  courses: z.array(
    z.object({
      code: z.string(),
      title: z.string(),
      units: z.number().nullable(),
      terms: z.array(z.object({ year: z.number(), term: z.number(), academicYear: z.string().optional() })),
      pre: z.array(z.string()),
      softPre: z.array(z.string()),
      coreq: z.array(z.string()),
      preNotes: z.string(),
      unitType: z.enum(['academic', 'non-academic', 'optional']).nullable(),
      sharesUnitsWith: z.array(z.string()),
    }),
  ),
});
export type Program = z.infer<typeof Programs>['items'][number] & {
  /** Such as "Economics (CLTSOE)". Missing when the names could not be loaded. */
  collegeTitle?: string;
};
export type ApiChecklist = z.infer<typeof Checklist>;
export type Found<T> = { found: true; value: T } | { found: false; message: string };

/** Who has to act: `network` the person, `busy` nobody, `source` animoAPI. Matches ErrorState. */
export type Fault = 'network' | 'busy' | 'source';
export class ApiError extends Error {
  readonly fault: Fault;
  constructor(fault: Fault, message: string) {
    super(message);
    this.fault = fault;
  }
}

/** `cache: 'reload'` skips the copy the browser kept: animoAPI lets it keep an answer for an hour. */
async function request(path: string, signal?: AbortSignal, cache?: RequestCache) {
  try {
    return await fetch(`${API_URL}${path}`, { ...(signal && { signal }), ...(cache && { cache }) });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('network', 'animoAPI could not be reached');
  }
}
/** null when it is not what this app expects. */
async function parse<T>(response: Response, schema: z.ZodType<T>): Promise<T | null> {
  if (!response.ok) throw new ApiError(response.status === 429 ? 'busy' : 'source', `animoAPI answered ${response.status}`);
  return schema.safeParse(await response.json().catch(() => null)).data ?? null;
}
/** An answer with parts missing may be one the browser kept from before animoAPI was updated, so it is asked for once more. */
async function read<T>(path: string, schema: z.ZodType<T>, signal?: AbortSignal, first?: Response): Promise<T> {
  const data = (await parse(first ?? (await request(path, signal)), schema)) ?? (await parse(await request(path, signal, 'reload'), schema));
  if (data === null) throw new ApiError('source', 'animoAPI answered in an unknown shape');
  return data;
}

export async function getPrograms(signal?: AbortSignal): Promise<Program[]> {
  return (await read('/v1/programs', Programs, signal)).items;
}

const Colleges = z.object({ items: z.array(z.object({ college: z.string(), name: z.string(), shortName: z.string() })) });
/** The names of the colleges. Nice to have: nothing may wait for them or fail without them. */
export async function getColleges(signal?: AbortSignal): Promise<z.infer<typeof Colleges>['items']> {
  return (await read('/v1/colleges', Colleges, signal)).items;
}

/** Something that is not there, in animoAPI's own words if it has any. */
async function missing(response: Response, otherwise: string): Promise<{ found: false; message: string }> {
  const body = z.object({ error: z.object({ message: z.string() }) }).safeParse(await response.json().catch(() => null));
  return { found: false, message: body.data?.error.message ?? otherwise };
}

/** A missing checklist is a normal answer, not an error. animoAPI's message says which IDs exist. */
export async function getChecklist(program: string, id: string, signal?: AbortSignal): Promise<Found<ApiChecklist>> {
  const path = `/v1/checklists/${encodeURIComponent(program)}/${encodeURIComponent(id)}`;
  const response = await request(path, signal);
  if (response.status === 404) return missing(response, `There is no ${program} checklist for ID ${id}.`);
  return { found: true, value: await read(path, Checklist, signal, response) };
}

/** From the newest checklist that prints them. null when none does. */
const Units = { units: z.number().nullable(), unitType: z.enum(['academic', 'non-academic', 'optional']).nullable() };
const Courses = z.object({ total: z.number(), items: z.array(z.object({ ...Units, code: z.string(), title: z.string(), formerCodes: z.array(z.string()), colleges: z.array(z.string()), batchIds: z.array(z.string()), programCount: z.number() })) });
export type CourseItem = z.infer<typeof Courses>['items'][number];
const OtherCodes = z.array(z.object({ code: z.string(), title: z.string() }));
const Seen = z.object({ batchId: z.string() });
const OneCourse = z.object({
  code: z.string(),
  /** As the newest checklist prints it. */
  title: z.string(),
  ...Units,
  /** Every name it is printed under, newest first. */
  titles: z.array(z.object({ title: z.string() })),
  firstSeen: Seen,
  lastSeen: Seen,
  programs: z.array(z.object({ program: z.string(), programName: z.string(), college: z.string(), batchIds: z.array(z.string()) })),
  /** More than one when its units changed, newest first. */
  allUnits: z.array(z.object({ ...Units, batchIds: z.array(z.string()) })),
  formerCodes: OtherCodes,
  laterCodes: OtherCodes,
  /** The same name under another code, while both are in use. */
  relatedCodes: OtherCodes,
  /** Courses that need this one, those in the most programs first. */
  requiredBy: z.array(z.object({ ...Units, code: z.string(), title: z.string(), as: z.array(z.enum(['pre', 'softPre'])), programCount: z.number(), batchIds: z.array(z.string()) })),
  /** Every code that `variants` require, with its name and units. */
  requires: z.array(z.object({ ...Units, code: z.string(), title: z.string() })),
  /** Checklists that print it the same way, together. */
  variants: z.array(z.object({
    title: z.string(),
    units: z.number().nullable(),
    unitType: z.enum(['academic', 'non-academic', 'optional']).nullable(),
    pre: z.array(z.string()),
    softPre: z.array(z.string()),
    coreq: z.array(z.string()),
    preNotes: z.string(),
    checklistCount: z.number(),
    /** Take one of them: they are in the same units cell. */
    sharesUnitsWith: z.array(z.string()),
    usedBy: z.array(z.object({ program: z.string(), batchIds: z.array(z.string()), terms: z.array(z.object({ year: z.number(), term: z.number() })) })),
  })),
});
export type ApiCourse = z.infer<typeof OneCourse>;
/** What animoAPI gives at once at most. */
export const MOST_COURSES = 200;

/** Courses whose code or name matches. An empty search gives them all, in alphabetical order. */
export async function getCourses(query: string, limit: number, signal?: AbortSignal): Promise<z.infer<typeof Courses>> {
  const search = query.trim() && `&q=${encodeURIComponent(query.trim().slice(0, 100))}`;
  return read(`/v1/courses?limit=${limit}${search}`, Courses, signal);
}
export async function getCourse(code: string, signal?: AbortSignal): Promise<Found<ApiCourse>> {
  const path = `/v1/courses/${encodeURIComponent(code)}`;
  const response = await request(path, signal);
  return response.status === 404 ? missing(response, `There is no course ${code}.`) : { found: true, value: await read(path, OneCourse, signal, response) };
}
