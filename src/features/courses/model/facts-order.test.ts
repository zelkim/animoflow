import { expect, it } from 'vitest';
import { checklist, course } from '@tests/course';
import { apiCourse } from '@tests/api-course';
import { factsOf, placeIn } from './facts';

const used = (program: string, ...batchIds: string[]) => ({ program, batchIds });
const printed = (...usedBy: Parameters<typeof apiCourse>[0][number]['usedBy']) => apiCourse([{ usedBy }]);

it('[B1] programs that still have it come first, then by name', () => {
  expect(factsOf(printed(used('OLD', '119'), used('B', '125'), used('A', '125'), used('MID', '121'))).programs.map((p) => p.program)).toEqual(['A', 'B', 'MID', 'OLD']);
});
it('[B2] the first ID is the lowest of all its programs, not of the last one listed', () => {
  expect(factsOf(printed(used('A', '125', '119'), used('B', '124', '122'))).span).toBe('from ID 119 to ID 125');
});
it('[B3] an academic course is not called non-academic', () => {
  expect(factsOf(printed(used('A', '125'))).nonAcademic).toBe(false);
});
it('[B4] a course no checklist prints has no facts to show, and does not crash', () => {
  expect(factsOf(apiCourse([]))).toEqual({ code: 'X', title: '', otherTitles: [], units: null, nonAcademic: false, span: '', former: [], later: [], related: [], programs: [] });
});
it('[B5] what must be passed is not listed again as only taken', () => {
  const place = placeIn(checklist(course('A', '1-1'), course('B', '1-1'), course('C', '1-2', { pre: ['A'], softPre: ['A', 'B'], coreq: ['Z'] })), 'C');
  expect([place?.hard.map((c) => c.code), place?.soft, place?.together]).toEqual([['A'], [{ code: 'B', title: 'B title' }], [{ code: 'Z', title: '' }]]);
});
