import { expect, it } from 'vitest';
import { marksOf } from './marks';
import { newVersion, withChange } from './version';

const version = (['A', 'B', 'C'] as const).reduce((v, key) => withChange(v, key, { A: { grade: 'P' as const }, B: { grade: '0.0' as const, color: 'pink' as const }, C: { note: 'x' } }[key]), newVersion('BSA', '123'));

it('[B1] a grade colors its course, and a color someone picked wins', () => {
  expect(marksOf(version)).toEqual({ A: { color: 'lime', fromGrade: true }, B: { color: 'pink' }, C: { note: 'x' } });
});
it('[B2] without the grade or the picked color, the course goes back', () => {
  expect(marksOf(withChange(version, 'A', { grade: undefined }))['A']).toBe(undefined);
  expect(marksOf(withChange(version, 'B', { color: undefined }))['B']).toEqual({ color: 'red', fromGrade: true });
});
