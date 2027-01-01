import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { sweep } from '../../../tests/sweep';
import { BOX, HEADER, layout, related } from './index';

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

it('[B10] twelve real checklists from across the colleges lay out without a problem', () => {
  expect(sweep(7, 125)).toEqual({ count: 12, found: [] });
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
