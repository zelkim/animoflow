import { expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { only } from '../../../tests/printed';
import { compose } from './compose';

const input = { checklist: checklist(course('A', '1-1'), course('B', '1-1')), programName: 'X', date: 'x', colors: { B: 'pink' }, gradeColors: { A: 'lime', B: 'red' }, grades: { courses: { A: 'Passed', B: 'Failed' }, terms: {}, summary: 's' } } as const;
const tints = (colors: boolean, grades: boolean) => compose(input, { flowchart: true, checklist: false, colors, grades, paper: 'long' }).flatMap((p) => only(p, 'box').flatMap((b) => (b.fill?.startsWith('tint-') ? [b.fill] : [])));

it('[B1] the colors of grades print only together with the grades, and a picked color wins', () => {
  expect(tints(true, true)).toEqual(['tint-lime', 'tint-pink']);
  expect(tints(true, false)).toEqual(['tint-pink']);
  expect(tints(false, true)).toEqual([]);
});
