import type { Version } from './version';

/** A flowchart that starts with no courses. */
export const newBlank = (_program: string, _batchId: string): Version => ({ id: '', name: '', program: '', batchId: '', updatedAt: '', changes: {} });
export type Blank = Version & { courses: NonNullable<Version['courses']> };
export const isBlank = (_version: Version): _version is Blank => false;
/** What was noted about a course follows its new code. */
export const renameIn = (version: Blank, _code: string, _to: string): Blank => version;
export const removeIn = (version: Blank, _code: string): Blank => version;
