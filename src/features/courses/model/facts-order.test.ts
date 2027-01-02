import { expect, it } from 'vitest';
import { checklist, course } from '@tests/course';
import type { ApiCourse } from '@/shared/animoapi';
import { factsOf, placeIn } from './facts';

const used = (program: string, ...batchIds: string[]) => ({ program, batchIds });
const printed = (...usedBy: object[]) => ({ code: 'X', variants: [{ title: 'Name', units: 3, unitType: 'academic', usedBy }] }) as unknown as ApiCourse;

it('[B1] programs that still have it come first, then by name', () => {
  expect(factsOf(printed(used('OLD', '119'), used('B', '125'), used('A', '125'), used('MID', '121'))).programs.map((p) => p.program)).toEqual(['A', 'B', 'MID', 'OLD']);
});
it('[B2] the first ID is the lowest of all its programs, not of the last one listed', () => {
  expect(factsOf(printed(used('A', '125', '119'), used('B', '124', '122'))).firstId).toBe('119');
});
it('[B3] an academic course is not called non-academic', () => {
  expect(factsOf(printed(used('A', '125'))).nonAcademic).toBe(false);
});
it('[B4] a course no checklist prints has no facts to show, and does not crash', () => {
  expect(factsOf({ code: 'X', variants: [] })).toEqual({ code: 'X', title: '', otherTitles: [], units: null, nonAcademic: false, firstId: null, programs: [] });
});
it('[B5] what must be passed is not listed again as only taken', () => {
  const place = placeIn(checklist(course('A', '1-1'), course('B', '1-1'), course('C', '1-2', { pre: ['A'], softPre: ['A', 'B'], coreq: ['Z'] })), 'C');
  expect([place?.hard.map((c) => c.code), place?.soft, place?.together]).toEqual([['A'], [{ code: 'B', title: 'B title' }], [{ code: 'Z', title: '' }]]);
});
