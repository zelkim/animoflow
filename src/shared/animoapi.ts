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

async function request(path: string, signal?: AbortSignal) {
  try {
    return await fetch(`${API_URL}${path}`, signal ? { signal } : {});
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('network', 'animoAPI could not be reached');
  }
}
async function read<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  if (!response.ok) throw new ApiError(response.status === 429 ? 'busy' : 'source', `animoAPI answered ${response.status}`);
  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new ApiError('source', 'animoAPI answered in an unknown shape');
  return parsed.data;
}

export async function getPrograms(signal?: AbortSignal): Promise<Program[]> {
  return (await read(await request('/v1/programs', signal), Programs)).items;
}

const Colleges = z.object({ items: z.array(z.object({ college: z.string(), name: z.string(), shortName: z.string() })) });
/** The names of the colleges. Nice to have: nothing may wait for them or fail without them. */
export async function getColleges(signal?: AbortSignal): Promise<z.infer<typeof Colleges>['items']> {
  return (await read(await request('/v1/colleges', signal), Colleges)).items;
}

/** Something that is not there, in animoAPI's own words if it has any. */
async function missing(response: Response, otherwise: string): Promise<{ found: false; message: string }> {
  const body = z.object({ error: z.object({ message: z.string() }) }).safeParse(await response.json().catch(() => null));
  return { found: false, message: body.data?.error.message ?? otherwise };
}

/** A missing checklist is a normal answer, not an error. animoAPI's message says which IDs exist. */
export async function getChecklist(program: string, id: string, signal?: AbortSignal): Promise<Found<ApiChecklist>> {
  const response = await request(`/v1/checklists/${encodeURIComponent(program)}/${encodeURIComponent(id)}`, signal);
  if (response.status === 404) return missing(response, `There is no ${program} checklist for ID ${id}.`);
  return { found: true, value: await read(response, Checklist) };
}

/** animoAPI does not send these for courses in lists yet. They are shown once it does. */
const Units = { units: z.number().nullable().optional(), unitType: z.enum(['academic', 'non-academic', 'optional']).nullable().optional() };
const Courses = z.object({ total: z.number(), items: z.array(z.object({ ...Units, code: z.string(), title: z.string(), formerCodes: z.array(z.string()), batchIds: z.array(z.string()), programCount: z.number() })) });
export type CourseItem = z.infer<typeof Courses>['items'][number];
const OtherCodes = z.array(z.object({ code: z.string(), title: z.string() }));
const Seen = z.object({ batchId: z.string() });
const OneCourse = z.object({
  code: z.string(),
  /** As the newest checklist prints it. */
  title: z.string(),
  /** From the newest checklist that prints them. null when none does. */
  units: z.number().nullable(),
  unitType: z.enum(['academic', 'non-academic', 'optional']).nullable(),
  /** Every name it is printed under, newest first. */
  titles: z.array(z.object({ title: z.string() })),
  firstSeen: Seen,
  lastSeen: Seen,
  programs: z.array(z.object({ program: z.string(), programName: z.string(), batchIds: z.array(z.string()) })),
  formerCodes: OtherCodes,
  laterCodes: OtherCodes,
  /** The same name under another code, while both are in use. */
  relatedCodes: OtherCodes,
  /** Courses that need this one, those in the most programs first. */
  requiredBy: z.array(z.object({ ...Units, code: z.string(), title: z.string(), as: z.array(z.enum(['pre', 'softPre'])), programCount: z.number(), batchIds: z.array(z.string()) })),
  /** Every code in `variants`, with its name and units. Not sent yet either. */
  requires: z.array(z.object({ ...Units, code: z.string(), title: z.string() })).optional(),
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
    usedBy: z.array(z.object({ program: z.string(), batchIds: z.array(z.string()) })),
  })),
});
export type ApiCourse = z.infer<typeof OneCourse>;
/** What animoAPI gives at once at most. */
export const MOST_COURSES = 200;

/** Courses whose code or name matches. An empty search gives them all, in alphabetical order. */
export async function getCourses(query: string, limit: number, signal?: AbortSignal): Promise<z.infer<typeof Courses>> {
  const search = query.trim() && `&q=${encodeURIComponent(query.trim().slice(0, 100))}`;
  return read(await request(`/v1/courses?limit=${limit}${search}`, signal), Courses);
}
export async function getCourse(code: string, signal?: AbortSignal): Promise<Found<ApiCourse>> {
  const response = await request(`/v1/courses/${encodeURIComponent(code)}`, signal);
  return response.status === 404 ? missing(response, `There is no course ${code}.`) : { found: true, value: await read(response, OneCourse) };
}
