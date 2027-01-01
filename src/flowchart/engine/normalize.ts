import type { Checklist, Flowchart } from './types';
export const normalize = (_c: Checklist): Flowchart => ({ columns: [], boxes: [], links: [], options: [], incomplete: false });
