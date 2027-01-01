import type { Cell, Point, Scene } from './types';
export const cellAt = (_scene: Scene, _at: Point): Cell => ({ year: 0, term: 0, row: -1 });
export const freeRow = (_scene: Scene, _cell: Cell, _id: string): number => -1;
