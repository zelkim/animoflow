import type { Version } from './version';
export type Saved = 'unchanged' | 'saved' | 'failed';
export const useVersion = (start: Version, _options: { onFirstSave?: (v: Version) => void } = {}) => ({ version: start, saved: 'unchanged' as Saved, change: (_next: (v: Version) => Version, _typing?: string) => {}, undo: () => {}, canUndo: false });
