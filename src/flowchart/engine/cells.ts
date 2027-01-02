import { nearestFree } from './rearrange';
import { BOX } from './size';
import type { Cell, Point, Scene } from './types';

/** The cell a point is in, or the closest one when it is outside the chart. */
export function cellAt({ columns, rows }: Scene, at: Point): Cell {
  const column = columns.findLast((c) => at.x >= c.x) ?? columns[0];
  const distance = (row: number) => Math.abs((rows[row] ?? 0) + BOX.height / 2 - at.y);
  const row = rows.reduce((best, _, r) => (distance(r) < distance(best) ? r : best), 0);
  return { year: column?.year ?? 1, term: column?.term ?? 1, row };
}

/** The row of a cell, or the closest free one when another box is in it. */
export function freeRow({ columns, boxes }: Scene, cell: Cell, id: string): number {
  const column = columns.findIndex((c) => c.year === cell.year && c.term === cell.term);
  return nearestFree(cell.row, (row) => !boxes.some((b) => b.id !== id && b.column === column && b.row === row));
}
