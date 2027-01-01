import type { Cell, Scene } from '@/flowchart/engine';
export interface Change { color?: string | undefined; note?: string | undefined; at?: Cell | undefined }
export interface Version { id: string; name: string; program: string; batchId: string; updatedAt: string; changes: Record<string, Change> }
export const NOTE_LIMIT = 280;
export const newVersion = (program: string, batchId: string): Version => ({ id: '', name: '', program, batchId, updatedAt: '', changes: {} });
export const withChange = (v: Version, _key: string, _c: Change): Version => v;
export const withoutChanges = (v: Version, _key: string): Version => v;
export const movesOf = (_v: Version): Record<string, Cell> => ({});
export const unusedChanges = (_v: Version, _s: Scene): string[] => [];
export const parseVersion = (_data: unknown): Version | null => null;
