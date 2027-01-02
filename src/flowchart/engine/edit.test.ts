import { expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { moveCourse, relate, setTerm, unrelate, updateCourse } from './edit';

const arrows = (d: ReturnType<typeof checklist>) => Object.fromEntries(d.courses.map((c) => [c.code, [c.pre, c.softPre, c.coreq]]));
const terms = (d: ReturnType<typeof checklist>) => d.courses.map((c) => c.terms.map((t) => `${t.year}-${t.term}`));

it('[B1] editing a course leaves the others as they were', () => {
  const d = checklist(course('A', '1-1'), course('B', '1-1'));
  expect(updateCourse(d, 'B', { title: 'New', units: 5 }).courses.map((c) => [c.title, c.units])).toEqual([['A title', 3], ['New', 5]]);
});
it('[B2] taking away a prerequisite leaves the same arrow of other courses', () => {
  const d = checklist(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }), course('C', '1-2', { pre: ['A', 'B'] }));
  expect(arrows(unrelate(d, 'B', 'pre', 'A'))).toEqual({ A: [[], [], []], B: [[], [], []], C: [['A', 'B'], [], []] });
});
it('[B3] taken together goes both ways, and is taken away on both sides only', () => {
  const d = relate(relate(checklist(course('A', '1-1'), course('B', '1-1'), course('C', '1-1')), 'A', 'coreq', 'B'), 'A', 'coreq', 'C');
  expect(arrows(d)).toEqual({ A: [[], [], ['B', 'C']], B: [[], [], ['A']], C: [[], [], ['A']] });
  expect(arrows(unrelate(d, 'A', 'coreq', 'B'))).toEqual({ A: [[], [], ['C']], B: [[], [], []], C: [[], [], ['A']] });
});
it('[B4] when two courses need each other, taking away one arrow leaves the other', () => {
  const d = checklist(course('A', '1-1', { pre: ['B'] }), course('B', '1-1', { pre: ['A'] }));
  expect(arrows(unrelate(d, 'A', 'pre', 'B'))).toEqual({ A: [[], [], []], B: [['A'], [], []] });
});
it('[B5] moving either box of a course printed twice leaves the other box', () => {
  const d = checklist(course('A', ['1-1', '1-2']));
  expect([terms(moveCourse(d, 'A', { year: 2, term: 1 })), terms(moveCourse(d, 'A#2', { year: 2, term: 1 }))]).toEqual([[['2-1', '1-2']], [['1-1', '2-1']]]);
});
it('[B6] the two boxes of a course in the same term become one', () => {
  expect(terms(setTerm(checklist(course('A', ['1-1', '1-2'])), 'A', 1, { year: 1, term: 1 }))).toEqual([['1-1']]);
});
