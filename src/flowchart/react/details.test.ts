import { expect, it } from 'vitest';
import { layout } from '../engine';
import { checklist, course } from '@tests/course';
import { details } from './details';

const scene = layout(
  checklist(
    course('A', '1-1'),
    course('B', '1-2', { pre: ['A', 'GONE', 'GEETHIC'], coreq: ['LAB'] }),
    course('LAB', '1-2'),
    course('C', '1-3', { softPre: ['B'] }),
    course('GEETHIC', null),
    course('SAME', '1-3', { pre: ['C'] }),
  ),
);

it('[B1] lists what to pass first, what to take with it, and what it opens', () => {
  const d = details(scene, 'B@1-2');
  expect(d?.hard).toEqual([{ code: 'A', id: 'A@1-1' }, { code: 'GONE', id: null, why: 'not in this checklist' }, { code: 'GEETHIC', id: null, why: 'one of the options' }]);
  expect(d?.together).toEqual([{ code: 'LAB', id: 'LAB@1-2' }]);
  expect(d?.opens).toEqual([{ code: 'C', id: 'C@1-3' }]);
});
it('[B2] keeps soft prerequisites apart', () => {
  const d = details(scene, 'C@1-3');
  expect([d?.hard, d?.soft]).toEqual([[], [{ code: 'B', id: 'B@1-2' }]]);
});
it('[B3] says when it is scheduled', () => {
  expect(details(scene, 'B@1-2')?.when).toBe('Year 1, Term 2 (2023-2024)');
});
it('[B4] warns when the checklist prints a prerequisite in the same term', () => {
  expect(details(scene, 'SAME@1-3')?.warning).toBe('The checklist schedules C in the same term.');
  expect(details(scene, 'B@1-2')?.warning).toBe(null);
});
it('[B5] a box that is not on this chart has no details', () => {
  expect(details(scene, 'NOPE@1-1')).toBe(null);
});
it('[B6] points to the copy of a co-requisite closest to the course', () => {
  const s = layout(checklist(course('LAB', ['1-1', '2-1']), course('A', '2-2', { coreq: ['LAB', 'GONE'] })));
  expect(details(s, 'A@2-2')?.together).toEqual([{ code: 'LAB', id: 'LAB@2-1' }, { code: 'GONE', id: null, why: 'not on this chart' }]);
});
it('[B7] warns when the checklist prints a prerequisite in a later term', () => {
  const s = layout(checklist(course('A', '1-1', { pre: ['B'], softPre: ['B'] }), course('B', '1-2')));
  const d = details(s, 'A@1-1');
  expect([d?.warning, d?.soft]).toEqual(['The checklist schedules B in a later term.', []]);
});
it('[B8] says it was you when a move caused the clash', () => {
  const s = layout(checklist(course('A', '1-1'), course('B', '1-2', { pre: ['A'] })), { moves: { B: { year: 1, term: 1, row: 3 } } });
  expect(details(s, 'B@1-2')?.warning).toBe('You placed A in the same term.');
});
it('[B9] says when units are non-academic or left out of the term total', () => {
  const s = layout(checklist(course('PE', '1-1', { units: 2, unitType: 'non-academic' }), course('MINOR01', '1-1', { unitType: 'optional' })));
  expect([details(s, 'PE@1-1')?.units, details(s, 'MINOR01@1-1')?.units]).toEqual(['2 non-academic units', '3 units, optional, not in the term total']);
});
it('[B10] names the course to choose between when two share their units', () => {
  const s = layout(checklist(course('CAMFILM', '1-1', { sharesUnitsWith: ['CAMJOUR'] }), course('CAMJOUR', '1-1', { sharesUnitsWith: ['CAMFILM'] })));
  expect(details(s, 'CAMFILM@1-1')?.either).toBe('Take this or CAMJOUR. Their units count once.');
});
