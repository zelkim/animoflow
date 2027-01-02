import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { versionsOf } from './facts';

const real = (code: string) => versionsOf(JSON.parse(readFileSync(new URL(`../../../../tests/contracts/course-${code}.json`, import.meta.url), 'utf8')));
const used = (program: string, ...batchIds: string[]) => ({ program, batchIds });

it('[B1] puts programs with the same requirements together, the most common version first', () => {
  const versions = versionsOf(apiCourse([
    { pre: ['A', 'B'], checklistCount: 2, usedBy: [used('P', '119', '120')] },
    { pre: ['A'], checklistCount: 1, usedBy: [used('P', '121')] },
    { pre: ['A'], title: 'Another name', checklistCount: 2, usedBy: [used('P', '123'), used('Q', '122')] },
  ]));
  expect(versions.map((v) => [v.hard, v.programs])).toEqual([
    [['A'], [{ program: 'P', ids: ['123', '121'] }, { program: 'Q', ids: ['122'] }]],
    [['A', 'B'], [{ program: 'P', ids: ['120', '119'] }]],
  ]);
});
it('[B2] the order in which codes are printed makes no other version', () => {
  expect(versionsOf(apiCourse([{ pre: ['A', 'B'], usedBy: [used('P', '123')] }, { pre: ['B', 'A'], usedBy: [used('Q', '123')] }]))).toHaveLength(1);
});
it.each([{ softPre: ['B'] }, { coreq: ['B'] }, { preNotes: 'Senior standing' }])('[B3] another %o is another version', (more) => {
  expect(versionsOf(apiCourse([{ pre: ['A'], usedBy: [used('P', '123')] }, { pre: ['A'], ...more, usedBy: [used('Q', '123')] }]))).toHaveLength(2);
});
it('[B4] reads real courses: one version everywhere, and two', () => {
  expect(real('FDNACCT').map((v) => [v.hard, v.notes, v.programs.length])).toEqual([[[], '', 160]]);
  expect(real('CSMATH1').map((v) => v.hard)).toEqual([['MTH101A'], ['MTH101A', 'BASMATH']]);
});
