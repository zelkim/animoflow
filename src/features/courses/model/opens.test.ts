import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { factsOf } from './facts';

const needing = (code: string, as: string[], more: object = {}) => ({ code, title: `${code} title`, as, programCount: 2, batchIds: ['119', '120'], ...more });
const facts = (...requiredBy: object[]) => factsOf(apiCourse([], { requiredBy }));

it('[B1] reads what a real course leads to, in every program', () => {
  const real = factsOf(JSON.parse(readFileSync(new URL('../../../../tests/contracts/course-CCPROG2.json', import.meta.url), 'utf8')));
  expect([real.opens.map((c) => c.code).sort(), real.opensSoft.map((c) => c.code)]).toEqual([['CCINFOM', 'CCPROG3'], ['CCDSALG']]);
  expect(real.opensSoft[0]).toMatchObject({ title: 'Data Structures and Algorithms', programCount: 6, ids: ['119', '120', '121', '122', '123', '124', '125'] });
});
it('[B2] a course that must be passed in some program is not listed again as only taken', () => {
  const { opens, opensSoft } = facts(needing('A', ['pre', 'softPre']), needing('B', ['softPre']));
  expect([opens.map((c) => c.code), opensSoft.map((c) => c.code)]).toEqual([['A'], ['B']]);
});
it('[B3] keeps the order of animoAPI, which has the most programs first', () => {
  expect(facts(needing('Z', ['pre']), needing('A', ['pre'])).opens.map((c) => c.code)).toEqual(['Z', 'A']);
});
it('[B4] units are passed on once animoAPI sends them, and are unknown until then', () => {
  const { opens } = facts(needing('A', ['pre']), needing('B', ['pre'], { units: 3, unitType: 'non-academic' }), needing('C', ['pre'], { units: null, unitType: null }));
  expect(opens.map((c) => [c.units, c.nonAcademic])).toEqual([[undefined, false], [3, true], [null, false]]);
});
it('[B5] names and units of required courses are found by their code', () => {
  const { about } = factsOf(apiCourse([], { requires: [{ code: 'A', title: 'First', units: 5, unitType: 'academic' }] }));
  expect([about.get('A'), about.get('B')]).toEqual([{ code: 'A', title: 'First', units: 5, nonAcademic: false }, undefined]);
});
