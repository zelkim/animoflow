import { removeCourse, renameCourse } from '@/flowchart/engine';
import { newVersion, type Version } from './version';

/** A flowchart of someone's own, with its courses in it instead of in animoAPI. */
export type Blank = Version & { courses: NonNullable<Version['courses']> };
export const isBlank = (version: Version): version is Blank => version.courses !== undefined;

/** A flowchart that starts with no courses. */
export const newBlank = (program: string, batchId: string): Version => ({ ...newVersion(program, batchId), name: program, courses: [] });

const ofCourse = (key: string, code: string) => key === code || key === `${code}#2`;
/** What was noted about a course follows its new code. */
export function renameIn(version: Blank, code: string, to: string): Blank {
  const next = to.trim().toUpperCase();
  const changes = Object.entries(version.changes).map(([key, change]) => [ofCourse(key, code) ? next + key.slice(code.length) : key, change]);
  return { ...renameCourse(version, code, to), changes: Object.fromEntries(changes) };
}
export function removeIn(version: Blank, code: string): Blank {
  return { ...removeCourse(version, code), changes: Object.fromEntries(Object.entries(version.changes).filter(([key]) => !ofCourse(key, code))) };
}
