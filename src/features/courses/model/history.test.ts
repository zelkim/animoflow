import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { factsOf } from './facts';

const real = (code: string) => factsOf(JSON.parse(readFileSync(new URL(`../../../../tests/contracts/course-${code}.json`, import.meta.url), 'utf8')));
const on = (...batchIds: string[]) => factsOf(apiCourse([{ usedBy: [{ program: 'A', batchIds }] }]));
const named = (programName: string) => factsOf(apiCourse([], { programs: [{ program: 'A', programName, batchIds: ['123'] }] })).programs[0]?.name;

it('[B1] a renamed course names the code it had before, and the old one the code it has now', () => {
  const link = (code: string) => [{ code, title: 'Research Method' }];
  expect([real('ACCREME').former, real('ACCREME').later]).toEqual([link('ACCTREM'), []]);
  expect([real('ACCTREM').former, real('ACCTREM').later]).toEqual([[], link('ACCREME')]);
});
it('[B2] a code with the same name that is still in use is not called a rename', () => {
  const { former, later, related } = real('LBYCALC');
  expect([former, later, related.map((c) => c.code)]).toEqual([[], [], ['LBYC121']]);
});
it('[I1] a course that was never renamed has no other codes', () => {
  const { former, later, related } = real('CCPROG2');
  expect([former, later, related]).toEqual([[], [], []]);
});
it('[B3] one ID number is not written as a span, and our oldest may not be the first', () => {
  expect([on('119').span, on('115').span, on('115', '117').span, real('ACCREME').span]).toEqual(['for ID 119', 'for ID 115 or earlier', 'from ID 115 or earlier to ID 117', 'from ID 116 to ID 117']);
});
it('[B4] programs are named without their degree, double degrees too', () => {
  expect(named('Bachelor of Science in Computer Science Major in Software Technology')).toBe('Computer Science Major in Software Technology');
  expect(named('Bachelor of Arts in Psychology and Bachelor of Science in Accountancy')).toBe('Psychology and Accountancy');
  expect(named('Bachelor of Secondary Education Major in English')).toBe('Bachelor of Secondary Education Major in English');
});
it('[B5] the name is the one animoAPI calls newest, and the others are kept', () => {
  const facts = factsOf(apiCourse([], { title: 'New', titles: [{ title: 'New', batchIds: ['125'] }, { title: 'Old', batchIds: ['119'] }, { title: '', batchIds: ['118'] }] }));
  expect([facts.title, facts.otherTitles]).toEqual(['New', ['Old']]);
});
