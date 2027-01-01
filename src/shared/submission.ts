import type { ApiChecklist } from './animoapi';
export type CourseEntry = ApiChecklist['courses'][number];
/** An official flowchart as a person submits it. */
export interface FlowchartDocument { program: string; programName: string; college: string; batchId: string; courses: CourseEntry[] }
export const parseDocument = (_data: unknown): FlowchartDocument | null => null;
