import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { factsOf, placeIn, versionsOf } from './facts';

const contract = (name: string) => JSON.parse(readFileSync(new URL(`../../../../tests/contracts/${name}.json`, import.meta.url), 'utf8'));
const variant = (change: object) => ({ title: 'Name', units: 3, unitType: 'academic', sharesUnitsWith: [], pre: [], softPre: [], coreq: [], preNotes: '', checklistCount: 1, usedBy: [], ...change });
const used = (program: string, ...batchIds: string[]) => ({ program, batchIds, terms: [] });
const course = (...variants: Parameters<typeof apiCourse>[0]) => apiCourse(variants);

it('[B1] lists every program once, with all its IDs, newest first', () => {
  const facts = factsOf(course(variant({ usedBy: [used('BSB', '119', '121'), used('BSA', '123')] }), variant({ usedBy: [used('BSB', '120', '125')] })));
  expect(facts.programs).toEqual([{ program: 'BSB', name: 'BSB', ids: ['125', '121', '120', '119'] }, { program: 'BSA', name: 'BSA', ids: ['123'] }]);
});
it('[B2] takes the name and units of the newest checklist, and keeps the other names', () => {
  const facts = factsOf(course(variant({ title: 'Old', units: 2, usedBy: [used('A', '119')] }), variant({ title: 'New', units: 4, unitType: 'non-academic', usedBy: [used('A', '124')] }), variant({ title: 'New', usedBy: [used('B', '120')] })));
  expect([facts.title, facts.units, facts.nonAcademic, facts.otherTitles]).toEqual(['New', 4, true, ['Old']]);
});
it('[B3] says from which ID to which it is on checklists, and that it may be older than the oldest we have', () => {
  expect([factsOf(course(variant({ usedBy: [used('A', '126', '124')] }))).span, factsOf(course(variant({ usedBy: [used('A', '115', '120')] }))).span]).toEqual(['from ID 124 to ID 126', 'from ID 115 or earlier to ID 120']);
});
it('[B4] reads a real course', () => {
  const facts = factsOf(contract('course-CSMATH1'));
  expect([facts.title, facts.units, facts.span, facts.programs.find((p) => p.program === 'BSCS-ST')?.ids]).toEqual(['Differential Calculus for Computer Science Students', 3, 'from ID 119 to ID 125', ['125', '124', '123', '122', '121', '120', '119']]);
});
it('[B5] in one program, says when it is taken and what needs it', () => {
  const place = placeIn(contract('checklist-BSCS-ST-123'), 'CCPROG2');
  expect(place?.when).toEqual(['Year 1, Term 2']);
  expect([place?.opens.map((c) => c.code), place?.opensSoft.map((c) => c.code)]).toEqual([['CCPROG3', 'CCINFOM'], ['CCDSALG']]);
  expect(versionsOf(contract('course-CCPROG2')).map((v) => [v.hard, v.soft, v.together, v.programs.length])).toEqual([[['CCPROG1'], [], [], 6]]);
});
it('[B6] a course the program does not have has no place in it', () => {
  expect(placeIn(contract('checklist-BSCS-ST-123'), 'FDNACCT')).toBe(null);
});
