import type { Flowchart, Scene } from './types';
export const route = (_f: Flowchart, _rows: Map<string, number>): Scene => ({ width: 0, height: 0, columns: [], boxes: [], lines: [], options: [], incomplete: false });
