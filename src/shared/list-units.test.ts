import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { getCourse, getCourses } from './animoapi';

const contract = (name: string) => JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8'));
const without = (key: string, from: object) => Object.fromEntries(Object.entries(from).filter(([k]) => k !== key));
/** How often animoAPI is asked when the browser kept `old` and `now` is what it says today. */
async function asked(old: object, now: object, ask: () => Promise<unknown>) {
  let times = 0;
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => (times++, new Response(JSON.stringify(init?.cache === 'reload' ? now : old))));
  await ask();
  return times;
}
afterEach(() => void vi.unstubAllGlobals());
const [course, list] = [contract('course-CCPROG2'), contract('courses')];

it('[B1] a list from before it had units is out of date', async () => {
  const old = { ...list, items: list.items.map((c: object) => without('units', c)) };
  expect(await asked(old, list, () => getCourses('', 50))).toBe(2);
});
it('[B2] a course from before it named what it requires, or gave units for what needs it, is out of date', async () => {
  expect(await asked(without('requires', course), course, () => getCourse('CCPROG2'))).toBe(2);
  expect(await asked({ ...course, requiredBy: course.requiredBy.map((c: object) => without('units', c)) }, course, () => getCourse('CCPROG2'))).toBe(2);
});
it('[I1] today\'s answers are used as they are', async () => {
  expect([await asked(list, {}, () => getCourses('', 50)), await asked(course, {}, () => getCourse('CCPROG2'))]).toEqual([1, 1]);
});
