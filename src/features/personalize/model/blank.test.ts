import { expect, it } from 'vitest';
import { addCourse, renameCourse, setTerm } from '@/flowchart/engine';
import { isBlank, newBlank, removeIn, renameIn, type Blank } from './blank';
import { decodeVersion, encodeVersion, fromFile, toFile } from './share';
import { newVersion, parseVersion, withChange } from './version';

const start = (): Blank => {
  const v = newBlank('My own plan', '125');
  if (!isBlank(v)) throw new Error('not blank');
  return v;
};
const withTwo = () => {
  const one = addCourse(start());
  const two = addCourse(one.draft);
  return setTerm(two.draft, 'NEW2', 1, { year: 1, term: 2 });
};

it('[B1] starts empty, named after its program, and is told apart from a copy of a real one', () => {
  const v = start();
  expect([v.name, v.program, v.batchId, v.courses, isBlank(newVersion('BSA', '123'))]).toEqual(['My own plan', 'My own plan', '125', [], false]);
});
it('[B2] school years are counted from the ID number', () => {
  expect(addCourse(start()).draft.courses[0]?.terms).toEqual([{ year: 1, term: 1, academicYear: '2025-2026' }]);
});
it('[B3] colors, notes and grades follow a course to its new code, for both of its terms, and go when it goes', () => {
  const marked = withChange(withChange(withChange(withTwo(), 'NEW1', { color: 'red' }), 'NEW2', { grade: '4.0' }), 'NEW2#2', { note: 'again' }) as Blank;
  const renamed = renameIn(marked, 'NEW2', ' math1 ');
  expect(renamed.changes).toEqual({ NEW1: { color: 'red' }, MATH1: { grade: '4.0' }, 'MATH1#2': { note: 'again' } });
  expect(renamed.courses).toEqual(renameCourse(marked, 'NEW2', 'math1').courses);
  const less = removeIn(renamed, 'MATH1');
  expect([less.changes, less.courses.map((c) => c.code)]).toEqual([{ NEW1: { color: 'red' } }, ['NEW1']]);
});
it('[B4] a link and a file carry the courses', async () => {
  const v = withTwo();
  expect((await decodeVersion(await encodeVersion(v)))?.courses).toEqual(v.courses);
  expect(fromFile(toFile(v).text)?.courses).toEqual(v.courses);
});
it('[B5] courses that cannot be right are refused', () => {
  const v = withTwo();
  expect(parseVersion({ ...v, courses: [{ ...v.courses[0], units: 99 }] })).toBe(null);
  expect(parseVersion({ ...v, courses: 'x' })).toBe(null);
  expect(parseVersion(v)).toEqual(v);
});
