import { expect, it } from 'vitest';
import { decodeVersion, encodeVersion, fromFile, toFile } from './share';
import { hasGrades, newVersion, parseVersion, withChange } from './version';

const mine = withChange(withChange(withChange(newVersion('BSA', '123'), 'A', { grade: '3.5' }), 'B', { grade: 'P', color: 'blue' }), 'C', { note: 'x' });

it('[B1] a grade is kept beside a color and a note, and can be taken back', () => {
  expect(mine.changes).toEqual({ A: { grade: '3.5' }, B: { grade: 'P', color: 'blue' }, C: { note: 'x' } });
  expect(withChange(withChange(mine, 'A', { grade: undefined }), 'B', { grade: undefined }).changes).toEqual({ B: { color: 'blue' }, C: { note: 'x' } });
});
it.each(['5.0', '3.7', 'A', '', 4])('[B2] a grade that does not exist (%s) is refused', (grade) => {
  expect(parseVersion({ ...mine, changes: { A: { grade } } })).toBe(null);
});
it('[B3] a share link leaves grades out, and nothing else', async () => {
  expect((await decodeVersion(await encodeVersion(mine)))?.changes).toEqual({ B: { color: 'blue' }, C: { note: 'x' } });
});
it('[B4] a share link has the grades when asked for', async () => {
  expect((await decodeVersion(await encodeVersion(mine, { grades: true })))?.changes).toEqual(mine.changes);
});
it('[B5] the backup file always has the grades', () => {
  expect(fromFile(toFile(mine).text)?.changes).toEqual(mine.changes);
});
it('[B6] knows whether there are any grades to share', () => {
  expect([hasGrades(mine), hasGrades(withChange(newVersion('BSA', '123'), 'A', { color: 'red' }))]).toEqual([true, false]);
});
