import { z } from 'zod';
import { COURSE_COLORS } from '@/design-system';
import type { Cell, Moves, Scene } from '@/flowchart/engine';
import { GRADES } from '@/shared/grades';
import { CourseList } from '@/shared/submission';

export const NOTE_LIMIT = 280;
const NAME_LIMIT = 60;

// Strict on purpose: versions also come from links and files that anyone can write.
const Place = z.object({ year: z.int().min(1).max(12), term: z.int().min(1).max(3), row: z.int().min(0).max(60) });
const OneChange = z.object({ color: z.enum(COURSE_COLORS).optional(), note: z.string().max(NOTE_LIMIT).optional(), grade: z.enum(GRADES).optional(), at: Place.optional() });
const Whole = z.object({
  id: z.string().min(1).max(60),
  name: z.string().max(NAME_LIMIT),
  program: z.string().min(1).max(60),
  batchId: z.string().regex(/^\d{1,4}$/),
  updatedAt: z.string().max(40),
  /** The courses themselves, for a flowchart that is not based on a real program. */
  courses: CourseList.optional(),
  changes: z.record(z.string().max(60), OneChange).refine((c) => Object.keys(c).length <= 400),
});

/** What someone changed about one course. */
export type Change = z.infer<typeof OneChange>;
/** Someone's own version: only the changes, by box key. The chart itself always comes from animoAPI. */
export type Version = z.infer<typeof Whole>;

export const newId = () => crypto.randomUUID();

export function newVersion(program: string, batchId: string): Version {
  return { id: newId(), name: `My ${program}`.slice(0, NAME_LIMIT), program, batchId, updatedAt: '', changes: {} };
}

/** Adds to what is changed about a course. An undefined value takes that change back. */
export function withChange(version: Version, key: string, change: Change): Version {
  const { color, note, grade, at } = { ...version.changes[key], ...change };
  const kept: Change = { ...(color && { color }), ...(note?.trim() && { note: note.slice(0, NOTE_LIMIT) }), ...(grade && { grade }), ...(at && { at }) };
  if (!Object.keys(kept).length) return withoutChanges(version, key);
  return { ...version, changes: { ...version.changes, [key]: kept } };
}
export function withoutChanges(version: Version, key: string): Version {
  return { ...version, changes: Object.fromEntries(Object.entries(version.changes).filter(([k]) => k !== key)) };
}
export const withName = (version: Version, name: string): Version => ({ ...version, name: name.slice(0, NAME_LIMIT) });

export const movesOf = (version: Version): Moves =>
  Object.fromEntries(Object.entries(version.changes).flatMap(([key, { at }]): [string, Cell][] => (at ? [[key, at]] : [])));

/** Changed courses that are not on the chart anymore. Kept, in case they come back. */
export function unusedChanges(version: Version, scene: Scene): string[] {
  const keys = new Set(scene.boxes.map((b) => b.key));
  return Object.keys(version.changes).filter((key) => !keys.has(key));
}

export function parseVersion(data: unknown): Version | null {
  return Whole.safeParse(data).data ?? null;
}

export const hasGrades = (version: Version) => Object.values(version.changes).some((c) => c.grade);
export const withoutGrades = (version: Version): Version =>
  Object.keys(version.changes).reduce((v, key) => withChange(v, key, { grade: undefined }), version);
