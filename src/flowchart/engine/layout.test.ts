import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { allChecklists, effort, sweep } from '../../../tests/sweep';
import { BOX, HEADER, layout, related } from './index';
import { assign } from './place';

const scene = (...courses: Parameters<typeof checklist>) => layout(checklist(...courses));
const find = (s: ReturnType<typeof scene>, code: string) => {
  const box = s.boxes.find((b) => b.code === code);
  if (!box) throw new Error(`no box for ${code}`);
  return box;
};

describe('layout', () => {
  it('[B1] a chain of prerequisites sits on one row with straight arrows', () => {
    const s = scene(course('X', '1-1'), course('A', '1-1'), course('B', '1-2', { pre: ['A'] }), course('C', '1-3', { pre: ['B'] }));
    expect(new Set(['A', 'B', 'C'].map((c) => find(s, c).y)).size).toBe(1);
    expect(s.lines.map((l) => l.points.length)).toEqual([2, 2]);
  });
  it('[B2] an arrow leaves the right side of one box and enters the left side of the next', () => {
    const s = scene(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }));
    const [a, b, points] = [find(s, 'A'), find(s, 'B'), s.lines[0]?.points];
    expect(points?.[0]).toEqual({ x: a.x + BOX.width, y: a.y + BOX.height / 2 });
    expect(points?.at(-1)).toEqual({ x: b.x, y: b.y + BOX.height / 2 });
  });
  it('[B3] co-requisites in the same term sit directly under each other', () => {
    const s = scene(course('ARCH', '1-1', { coreq: ['LAB'] }), course('X', '1-1'), course('Y', '1-1'), course('LAB', '1-1'));
    expect(Math.abs(find(s, 'ARCH').row - find(s, 'LAB').row)).toBe(1);
  });
  it('[B4] an arrow over a term goes around the boxes in between', () => {
    const middle = Array.from({ length: 6 }, (_, i) => course(`M${i}`, '1-2'));
    const s = scene(course('A', '1-1'), ...middle, course('B', '1-3', { pre: ['A'] }));
    const points = s.lines[0]?.points ?? [];
    const inside = points.slice(1).some((p, i) => {
      const q = points[i] ?? p;
      return s.boxes.some((b) => Math.min(p.x, q.x) < b.x + BOX.width && Math.max(p.x, q.x) > b.x && Math.min(p.y, q.y) < b.y + BOX.height && Math.max(p.y, q.y) > b.y);
    });
    expect(inside).toBe(false);
  });
  it('[B5] every box is below the headers and inside the chart', () => {
    const s = scene(course('A', '1-1'), course('B', '2-3', { pre: ['A'] }));
    for (const b of s.boxes) {
      expect(b.y).toBeGreaterThanOrEqual(HEADER);
      expect(b.x + BOX.width).toBeLessThanOrEqual(s.width);
      expect(b.y + BOX.height).toBeLessThanOrEqual(s.height);
    }
  });
  it('[B9] courses without arrows keep the order of the checklist', () => {
    const s = scene(course('LCC..01', '1-1'), course('LCC..02', '1-1'), course('LCC..03', '1-1'));
    expect(['LCC..01', 'LCC..02', 'LCC..03'].map((c) => find(s, c).row)).toEqual([2, 3, 4]);
  });
  it('[B6] the same checklist always gives the same chart', () => {
    const make = () => scene(course('A', '1-1'), course('B', '1-1'), course('C', '1-2', { pre: ['A', 'B'] }));
    expect(make()).toEqual(make());
  });
});

it('[B10] fourteen real checklists from across the colleges lay out without a problem', () => {
  expect(sweep(7, 125)).toEqual({ count: 14, found: [] });
});

describe('tidiness, which may only get better', () => {
  const all = allChecklists();
  // Measured on 1 January 2027. Lower the limits when the engine improves, never raise them.
  it.each([
    ['BSCS-ST 123', (i: number) => `${all[i]?.program} ${all[i]?.batchId}` === 'BSCS-ST 123', { straight: 25, corners: 98, climb: 3338 }],
    ['BSA 123', (i: number) => `${all[i]?.program} ${all[i]?.batchId}` === 'BSA 123', { straight: 24, corners: 132, climb: 3917 }],
    ['a sample of fourteen', (i: number) => i % 125 === 7, { straight: 355, corners: 1896, climb: 60261 }],
  ])('[B11] %s keeps its straight arrows and adds no corners or climbs', (_name, chosen, limit) => {
    const now = effort(all.filter((_, i) => chosen(i)));
    expect(now.straight).toBeGreaterThanOrEqual(limit.straight);
    expect(now.corners).toBeLessThanOrEqual(limit.corners);
    expect(now.climb).toBeLessThanOrEqual(limit.climb);
  });
  it('[B12] rows are given out at the lowest total cost, even when the first choice has to give way', () => {
    // Alone, both want row 0. Together, 0 + 1 + 2 by hand: first takes row 1, second row 0, third row 2.
    expect(assign([[1, 2, 9], [1, 9, 9], [9, 2, 3]])).toEqual([1, 0, 2]);
  });
  it('[B13] a small chart takes exactly the room it needs', () => {
    const s = scene(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }));
    // Left margin 32, two boxes of 144, one gutter of 40 between them and one after.
    expect([s.width, s.columns.map((c) => [c.x, c.width])]).toEqual([400, [[16, 180], [196, 184]]]);
  });
  it('[B14] two pairs of co-requisites in one term both stay together', () => {
    const s = scene(course('A', '1-1', { coreq: ['LABA'] }), course('B', '1-1', { coreq: ['LABB'] }), course('LABB', '1-1'), course('LABA', '1-1'));
    expect([Math.abs(find(s, 'A').row - find(s, 'LABA').row), Math.abs(find(s, 'B').row - find(s, 'LABB').row)]).toEqual([1, 1]);
    expect(new Set(s.boxes.map((b) => b.row)).size).toBe(4);
  });
});

describe('related', () => {
  const s = scene(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }), course('C', '1-3', { pre: ['B'] }), course('D', '1-2', { pre: ['A'] }));
  it('[B7] is everything needed before a course and everything it opens, but not its siblings', () => {
    expect([...related(s.lines, 'B@1-2')].sort()).toEqual(['A@1-1', 'B@1-2', 'C@1-3']);
  });
  it('[B8] stops when prerequisites go in a circle', () => {
    const loop = scene(course('A', '1-1', { pre: ['B'] }), course('B', '1-2', { pre: ['A'] }));
    expect([...related(loop.lines, 'A@1-1')].sort()).toEqual(['A@1-1', 'B@1-2']);
  });
});
