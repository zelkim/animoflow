import { describe, expect, it } from 'vitest';
import { course } from '../../../tests/course';
import { findProblems } from './check';

const texts = (...courses: Parameters<typeof findProblems>[0]) => findProblems(courses).map((p) => p.text);

describe('problems of a flowchart', () => {
  it('[B1] a sound one has none, even when it names a course that is not listed', () => {
    expect(texts(course('A', '1-1'), course('B', '1-2', { pre: ['A', 'GONE'] }), course('OPT', null))).toEqual([]);
  });
  it('[B2] a code used twice is named once', () => {
    expect(findProblems([course('A', '1-1'), course('A', '1-2'), course('A', null)])).toEqual([{ code: 'A', text: 'A is listed 3 times. Give each course its own code, or remove the extra ones.' }]);
  });
  it('[B3] a missing title and a missing code are named', () => {
    expect(texts(course('A', '1-1', { title: '  ' }), course(' ', '1-1'))).toEqual(['A has no title.', 'A course has no code.']);
  });
  it('[B4] a circle of prerequisites is spelled out, once', () => {
    expect(texts(course('A', '1-1', { pre: ['C'] }), course('B', '1-2', { pre: ['A'] }), course('C', '1-3', { softPre: ['B'] }))).toEqual(['A, B and C need each other in a circle. Remove one of the arrows.']);
  });
  it('[B5] a course that needs itself is named', () => {
    expect(texts(course('A', '1-1', { pre: ['A'] }))).toEqual(['A is listed as its own prerequisite.']);
  });
  it('[B6] two courses that need the same one are no circle', () => {
    expect(texts(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }), course('C', '1-2', { pre: ['A'] }), course('D', '1-3', { pre: ['B', 'C'] }))).toEqual([]);
  });
  it('[B7] a flowchart without any scheduled course has nothing to show', () => {
    expect([texts(), texts(course('A', null))]).toEqual([['No course has a term yet.'], ['No course has a term yet.']]);
  });
});
it('[B8] only the courses inside a circle are named, not those that lead into or out of it', () => {
  const found = findProblems([course('IN', '1-3', { pre: ['A'] }), course('A', '1-1', { pre: ['B', 'OUT'] }), course('B', '1-2', { pre: ['A'] }), course('OUT', '1-1')]);
  expect(found).toEqual([{ code: 'A', text: 'A and B need each other in a circle. Remove one of the arrows.' }]);
});
