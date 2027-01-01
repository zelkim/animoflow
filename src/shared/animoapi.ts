export type Fault = 'network' | 'busy' | 'source';
export class ApiError extends Error { constructor(public fault: Fault, message: string) { super(message); } }
export interface Program { program: string; college: string; batchIds: string[] }
export interface ApiChecklist { program: string; batchId: string; college: string; readMethod: string; courses: { code: string; title: string; units: number | null; terms: { year: number; term: number; academicYear?: string | undefined }[]; pre: string[]; softPre: string[]; coreq: string[]; preNotes: string }[] }
export type Found<T> = { found: true; value: T } | { found: false; message: string };
export const getPrograms = async (_signal?: AbortSignal): Promise<Program[]> => [];
export const getChecklist = async (_program: string, _id: string, _signal?: AbortSignal): Promise<Found<ApiChecklist>> => ({ found: false, message: '' });
