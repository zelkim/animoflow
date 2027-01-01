import { describe, expect, it } from 'vitest';
import { course } from '../../../tests/course';
import { compare, fingerprint } from './compare';

describe('comparing two flowcharts', () => {
  it('[B1] finds added and removed courses', () => {
    const c = compare([course('A', '1-1'), course('B', '1-1')], [course('B', '1-1'), course('C', '1-2')]);
    expect([c.added.map((x) => x.code), c.removed.map((x) => x.code), c.changed]).toEqual([['C'], ['A'], []]);
  });
  it('[B2] says in words what changed about a course', () => {
    const before = course('B', '1-2', { pre: ['A', 'X'], units: 3 });
    const after = course('B', '1-3', { title: 'New', pre: ['A', 'C'], units: null, unitType: 'non-academic', preNotes: 'Ask first' });
    expect(compare([before], [after]).changed).toEqual([{
      code: 'B',
      changes: ['Title: B title → New', 'Units: 3 → not set', 'Kind of units: academic → non-academic', 'Term: Year 1, Term 2 → Year 1, Term 3', 'Pass first: added C, removed X', 'Also printed: nothing → Ask first'],
    }]);
  });
  it('[B3] the order of courses, terms and prerequisites is no change', () => {
    const [a, b] = [course('A', ['1-1', '1-2']), course('B', '1-3', { pre: ['A', 'C'], coreq: ['L', 'M'] })];
    const c = compare([a, b], [course('B', '1-3', { pre: ['C', 'A'], coreq: ['M', 'L'] }), course('A', ['1-2', '1-1'])]);
    expect(c).toEqual({ added: [], removed: [], changed: [] });
  });
  it('[B4] a fingerprint stays when only the order differs, and changes with any detail', () => {
    const [a, b] = [course('A', '1-1'), course('B', '1-2', { pre: ['A', 'C'] })];
    const same = fingerprint([course('B', '1-2', { pre: ['C', 'A'] }), a]);
    expect(fingerprint([a, b])).toBe(same);
    expect(same).toMatch(/^[0-9a-f]{8,}$/);
    const others = [[a], [a, { ...b, units: 4 }], [a, { ...b, title: 'x' }], [a, { ...b, softPre: ['A'] }], [a, course('B', '1-3', { pre: ['A', 'C'] })]].map(fingerprint);
    expect(new Set([same, ...others]).size).toBe(6);
  });
});
