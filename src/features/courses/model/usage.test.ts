import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { factsOf } from './facts';
import { byCollege, eitherOf, otherUnits, takenOf } from './usage';

const real = (code: string) => JSON.parse(readFileSync(new URL(`../../../../tests/contracts/course-${code}.json`, import.meta.url), 'utf8'));
/** Programs that take it: `P: '1-2'`, or with other terms for older IDs. */
const taken = (...programs: [program: string, ...when: [batchId: string, ...terms: string[]][]][]) =>
  apiCourse([{ usedBy: programs.flatMap(([program, ...when]) => when.map(([batchId, ...terms]) => ({ program, batchIds: [batchId], terms: terms.map((t) => ({ year: Number(t[0]), term: Number(t[2]) })) }))) }]);

it('[B1] says when it is taken, if all programs agree', () => {
  expect([takenOf(real('CCPROG2')), takenOf(taken(['P', ['123', '1-2']], ['Q', ['123', '1-2']]))]).toEqual(['Year 1, Term 2', 'Year 1, Term 2']);
});
it('[B2] says usually when at least half agree, and otherwise that it varies', () => {
  expect(takenOf(taken(['P', ['123', '1-2']], ['Q', ['123', '2-1']]))).toBe('Usually Year 1, Term 2');
  expect(takenOf(taken(['P', ['123', '1-2']], ['Q', ['123', '2-1']], ['R', ['123', '3-1']]))).toBe('Varies by program');
});
it('[B3] counts each program once, by its newest ID', () => {
  expect(takenOf(taken(['P', ['119', '3-1'], ['120', '3-1'], ['123', '1-2']], ['Q', ['123', '1-2']]))).toBe('Year 1, Term 2');
});
it('[B4] knows courses printed in two terms, and in none', () => {
  expect([takenOf(taken(['P', ['123', '4-1', '4-2']])), takenOf(taken(['P', ['123']])), takenOf(apiCourse([]))]).toEqual(['Year 4, Term 1 and Year 4, Term 2', 'No fixed term', '']);
});
it('[B5] puts programs under their college, the one with the most first, each with its term', () => {
  const course = { ...taken(['P', ['123', '1-2']], ['Q', ['119', '1-1'], ['123', '2-3']], ['R', ['123']]), programs: [['P', 'CLA'], ['Q', 'CCS'], ['R', 'CCS']].map(([program = '', college = '']) => ({ program, programName: program, college, batchIds: ['123'] })) };
  expect(byCollege(course, factsOf(course).programs).map((c) => [c.college, c.programs.map((p) => [p.program, p.when])])).toEqual([['CCS', [['Q', 'Year 2, Term 3'], ['R', 'No fixed term']]], ['CLA', [['P', 'Year 1, Term 2']]]]);
});
it('[B6] says what other units it had and for which IDs, only when they differ', () => {
  const printed = (units: number, unitType: string, ...batchIds: string[]) => ({ units, unitType, batchIds, checklistCount: 1 });
  expect(otherUnits(apiCourse([], { allUnits: [printed(2, 'academic', '125'), printed(3, 'academic', '121', '122')] }))).toBe('3 on ID 121–122');
  expect(otherUnits(apiCourse([], { allUnits: [printed(3, 'academic', '125'), printed(3, 'non-academic', '119')] }))).toBe('(3) on ID 119');
  expect(otherUnits(real('CCPROG2'))).toBe('');
});
it('[B7] names the courses it can be taken instead of, each once', () => {
  expect(eitherOf(apiCourse([{ sharesUnitsWith: ['B'], usedBy: [] }, { sharesUnitsWith: ['B', 'C'], usedBy: [] }]))).toEqual(['B', 'C']);
  expect(eitherOf(real('CCPROG2'))).toEqual([]);
});
