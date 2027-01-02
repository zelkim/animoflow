import { describe, expect, it } from 'vitest';
import { course } from '@tests/course';
import { newDraft, updateCourse } from './draft';
import { describeChanges, draftProblems, sendProblems } from './problems';

const from = { programName: 'Test Program', college: 'CCS', courses: [course('A', '1-1'), course('B', '1-2', { pre: ['A'] })] };
const correction = newDraft('TEST', '123', from);
const fresh = { ...correction, original: null };
const texts = (problems: { text: string }[]) => problems.map((p) => p.text);

describe('what blocks sending', () => {
  it('[B1] nothing, for a sound new flowchart', () => {
    expect(sendProblems(fresh)).toEqual([]);
  });
  it('[B2] a missing name and college are both named', () => {
    expect(texts(draftProblems({ ...fresh, programName: '  ', college: '' }))).toEqual(['The program has no name yet.', 'Choose the college.']);
  });
  it('[B3] the problems of its courses come first, and lead to the course', () => {
    expect(draftProblems({ ...updateCourse(fresh, 'A', { title: '' }), college: '' })[0]).toEqual({ code: 'A', text: 'A has no title.' });
  });
  it('[B4] a correction that corrects nothing cannot be sent, but is no problem while editing', () => {
    expect([texts(sendProblems(correction)), draftProblems(correction)]).toEqual([['Nothing is different from the current flowchart yet.'], []]);
    expect(sendProblems(updateCourse(correction, 'A', { units: 4 }))).toEqual([]);
  });
  it('[B5] an impossible program code is explained', () => {
    expect(texts(sendProblems({ ...fresh, program: '<b>' }))).toEqual(['The program code or ID number is not possible. Start again with the right one.']);
  });
});

it('[B6] changes are counted in words', () => {
  const changed = { ...correction, courses: [course('A', '1-1', { units: 4 }), course('C', '1-1'), course('D', '1-1')] };
  expect([describeChanges(changed), describeChanges(correction), describeChanges(fresh)]).toEqual(['2 courses added, 1 course changed, 1 course removed', 'No changes yet', '2 courses added']);
});
