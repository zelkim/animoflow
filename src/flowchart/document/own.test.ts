import { expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { say } from '../../../tests/printed';
import { compose } from './compose';

it("[B1] every page of a student's own flowchart says that it belongs to no program", () => {
  const pages = compose({ checklist: checklist(course('A', '1-1')), programName: 'My plan', date: 'x', own: true }, { flowchart: true, checklist: true, colors: true, grades: true, paper: 'a4' });
  expect(pages.map((p) => say(p, "A student's own flowchart, not of any program")?.align)).toEqual(['right', 'right']);
});
