import { describe, expect, it } from 'vitest';
import { layout } from '@/flowchart/engine';
import { checklist, course } from '@tests/course';
import { movesOf, newVersion, NOTE_LIMIT, parseVersion, unusedChanges, withChange, withName, withoutChanges } from './version';

const fresh = newVersion('BSCS-ST', '123');

describe('a version', () => {
  it('[B1] starts with a name and no changes', () => {
    expect([fresh.name, fresh.program, fresh.batchId, fresh.changes]).toEqual(['My BSCS-ST', 'BSCS-ST', '123', {}]);
    expect(newVersion('BSCS-ST', '123').id).not.toBe(fresh.id);
  });
  it('[B2] collects a color, a note and a place for one course', () => {
    const v = withChange(withChange(withChange(fresh, 'A', { color: 'red' }), 'A', { note: 'With Ana' }), 'A', { at: { year: 1, term: 2, row: 3 } });
    expect(v.changes).toEqual({ A: { color: 'red', note: 'With Ana', at: { year: 1, term: 2, row: 3 } } });
    expect(fresh.changes).toEqual({});
  });
  it('[B3] forgets a course once nothing about it is changed', () => {
    const v = withChange(fresh, 'A', { color: 'red' });
    expect(withChange(v, 'A', { color: undefined }).changes).toEqual({});
    expect(withChange(withChange(fresh, 'A', { note: 'x' }), 'A', { note: '   ' }).changes).toEqual({});
    expect(withoutChanges(v, 'A').changes).toEqual({});
  });
  it('[B4] cuts a note at the limit', () => {
    expect(withChange(fresh, 'A', { note: 'x'.repeat(NOTE_LIMIT + 1) }).changes['A']?.note).toHaveLength(NOTE_LIMIT);
  });
  it('[B5] hands the engine only the moved courses', () => {
    const v = withChange(withChange(fresh, 'A', { color: 'red' }), 'B', { at: { year: 1, term: 2, row: 0 } });
    expect(movesOf(v)).toEqual({ B: { year: 1, term: 2, row: 0 } });
  });
  it('[B6] keeps changes to courses the checklist no longer has, and can name them', () => {
    const v = withChange(withChange(fresh, 'A', { color: 'red' }), 'GONE', { note: 'x' });
    expect(unusedChanges(v, layout(checklist(course('A', '1-1'))))).toEqual(['GONE']);
  });
});

describe('reading a version from outside', () => {
  const good = { ...withChange(fresh, 'A', { color: 'red', note: 'x', at: { year: 1, term: 2, row: 0 } }), updatedAt: '2027-01-01T00:00:00.000Z' };
  it('[B7] accepts what the app itself writes', () => {
    expect(parseVersion(JSON.parse(JSON.stringify(good)))).toEqual(good);
  });
  it.each([
    ['not an object', 'hello'],
    ['no program', { ...good, program: undefined }],
    ['a color that does not exist', { ...good, changes: { A: { color: 'url(x)' } } }],
    ['a term 9', { ...good, changes: { A: { at: { year: 1, term: 9, row: 0 } } } }],
    ['a row a billion down', { ...good, changes: { A: { at: { year: 1, term: 1, row: 1e9 } } } }],
    ['a note over the limit', { ...good, changes: { A: { note: 'x'.repeat(NOTE_LIMIT + 1) } } }],
    ['a name of 1,000 letters', { ...good, name: 'x'.repeat(1000) }],
  ])('[B8] refuses one with %s', (_what, data) => {
    expect(parseVersion(data)).toBe(null);
  });
});

it('[B9] clearing one course leaves the others as they were', () => {
  const v = withChange(withChange(fresh, 'A', { color: 'red' }), 'B', { note: 'x' });
  expect(withoutChanges(v, 'A').changes).toEqual({ B: { note: 'x' } });
});
it('[B10] a new name is cut at 60 letters and keeps the changes', () => {
  const v = withName(withChange(fresh, 'A', { color: 'red' }), 'x'.repeat(61));
  expect([v.name, v.changes]).toEqual(['x'.repeat(60), { A: { color: 'red' } }]);
});
