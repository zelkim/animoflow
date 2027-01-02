import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { factsOf } from './facts';

it('[R1] a course whose newest checklist prints no units has those of the newest one that does', () => {
  const { units, nonAcademic } = factsOf(JSON.parse(readFileSync(new URL('../../../../tests/contracts/course-GELECSP.json', import.meta.url), 'utf8')));
  expect([units, nonAcademic]).toEqual([3, false]);
});
it('[B1] units in parentheses on the checklist are non-academic', () => {
  const { units, nonAcademic } = factsOf(apiCourse([], { units: 1.5, unitType: 'non-academic' }));
  expect([units, nonAcademic]).toEqual([1.5, true]);
});
