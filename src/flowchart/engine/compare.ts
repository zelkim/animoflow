import type { Course } from './types';
export interface Changed { code: string; changes: string[] }
export interface Comparison { added: Course[]; removed: Course[]; changed: Changed[] }
export const compare = (_before: Course[], _after: Course[]): Comparison => ({ added: [], removed: [], changed: [] });
export const fingerprint = (_courses: Course[]): string => '';
