import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { allChecklists, problems } from '../../../tests/sweep';
import { BOX, cellAt, freeRow, layout } from './index';
import type { Moves } from './index';

const official = checklist(
  course('A', '1-1'),
  course('B', '1-2', { pre: ['A'] }),
  course('C', '1-3', { pre: ['B'], units: 1 }),
  course('FILM', ['1-1', '1-3']),
);
const moved = (moves: Moves, editing = false) => layout(official, { moves, editing });
const where = (s: ReturnType<typeof moved>, key: string) => {
  const box = s.boxes.find((b) => b.key === key);
  const column = s.columns[box?.column ?? -1];
  return [column?.year, column?.term, box?.row];
};

describe('moved courses', () => {
  it('[B1] sit in the term and row they were put in, and are marked as moved', () => {
    const s = moved({ C: { year: 1, term: 2, row: 3 } });
    expect(where(s, 'C')).toEqual([1, 2, 3]);
    expect(s.boxes.filter((b) => b.moved).map((b) => b.key)).toEqual(['C']);
  });
  it('[B2] take their units with them', () => {
    expect(moved({ C: { year: 1, term: 2, row: 3 } }).columns.map((c) => [c.units, c.count])).toEqual([[6, 2], [4, 2], [3, 1]]);
  });
  it('[B3] leave every other course where it was', () => {
    const rows = (s: ReturnType<typeof moved>) => s.boxes.filter((b) => b.key !== 'C').map((b) => [b.key, b.column, b.row]);
    expect(rows(moved({ C: { year: 1, term: 2, row: 3 } }))).toEqual(rows(layout(official)));
  });
  it('[B4] can go past the last term, which adds the terms in between', () => {
    const s = moved({ C: { year: 2, term: 2, row: 0 } });
    expect(s.columns.map((c) => `${c.year}-${c.term} ${c.academicYear}`)).toEqual(['1-1 2023-2024', '1-2 2023-2024', '1-3 2023-2024', '2-1 2024-2025', '2-2 2024-2025']);
    expect(where(s, 'C')).toEqual([2, 2, 0]);
  });
  it('[B5] flag a prerequisite that is now in the same or a later term', () => {
    const direction = (moves: Moves) => moved(moves).lines.map((l) => [l.to.split('@')[0], l.direction]);
    expect(direction({ B: { year: 1, term: 1, row: 4 } })).toEqual([['B', 'same'], ['C', 'forward']]);
    expect(direction({ A: { year: 1, term: 3, row: 4 } })).toEqual([['B', 'back'], ['C', 'forward']]);
  });
  it('[B6] go to the nearest free row when theirs is taken', () => {
    const row = where(layout(official), 'B')[2] as number;
    const s = moved({ C: { year: 1, term: 2, row } });
    expect(where(s, 'B')[2]).toBe(row);
    expect(Math.abs((where(s, 'C')[2] as number) - row)).toBe(1);
  });
  it('[B7] tell the copies of a repeated course apart', () => {
    const s = moved({ 'FILM#2': { year: 1, term: 2, row: 4 } });
    expect([where(s, 'FILM').slice(0, 2), where(s, 'FILM#2').slice(0, 2)]).toEqual([[1, 1], [1, 2]]);
  });
  it('[B8] are ignored for a course that is no longer on the checklist, or a term before the first', () => {
    const later = checklist(course('A', '2-1'));
    expect(layout(later, { moves: { A: { year: 1, term: 1, row: 0 }, GONE: { year: 2, term: 2, row: 0 } } })).toEqual(layout(later));
  });
});

describe('editing', () => {
  it('[B9] offers a year of empty terms and one empty row', () => {
    const [plain, editing] = [layout(official), moved({}, true)];
    expect(editing.columns.length - plain.columns.length).toBe(3);
    expect(editing.rows.length - plain.rows.length).toBe(1);
  });
  it('[B10] finds the cell under a point, and the closest one outside the chart', () => {
    const s = moved({}, true);
    const b = s.boxes.find((x) => x.key === 'B');
    const middle = { x: (b?.x ?? 0) + BOX.width / 2, y: (b?.y ?? 0) + BOX.height / 2 };
    expect(cellAt(s, middle)).toEqual({ year: 1, term: 2, row: b?.row });
    expect(cellAt(s, { x: middle.x + 20, y: middle.y + 15 })).toEqual({ year: 1, term: 2, row: b?.row });
    expect(cellAt(s, { x: -500, y: -500 })).toEqual({ year: 1, term: 1, row: 0 });
    expect(cellAt(s, { x: 99999, y: 99999 })).toEqual({ year: 2, term: 3, row: s.rows.length - 1 });
  });
  it('[B11] a cell held by another course gives the closest free row, and its own cell is free', () => {
    const s = moved({}, true);
    const b = s.boxes.find((x) => x.key === 'B');
    const cell = { year: 1, term: 2, row: b?.row ?? 0 };
    expect(freeRow(s, cell, 'B@1-2')).toBe(cell.row);
    expect(Math.abs(freeRow(s, cell, 'C@1-3') - cell.row)).toBe(1);
  });
});

it('[B12] 166 real charts stay clean with a fifth of their courses moved', () => {
  const found = allChecklists().filter((_, i) => i % 9 === 0).flatMap((c) => {
    const before = layout(c);
    const moves = Object.fromEntries(before.boxes.filter((_, i) => i % 5 === 0).map((b, i) => {
      const column = before.columns[(b.column + 1) % before.columns.length];
      return [b.key, { year: column?.year ?? 1, term: column?.term ?? 1, row: i % 9 }];
    }));
    return problems(c, layout(c, { moves, editing: true })).filter((p) => p !== 'a course is not in its printed term');
  });
  expect(found).toEqual([]);
});
