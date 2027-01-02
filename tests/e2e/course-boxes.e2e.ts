import { expect, test, type Page } from '@playwright/test';
import { api, contract, violations } from './api';

const region = (page: Page, name: string) => page.getByRole('region', { name });
/** An answer from before animoAPI sent units for courses in lists. */
const withoutUnits = (courses: object[]) => courses.map((c) => ({ ...c, units: undefined, unitType: undefined }));
/** Gives the old answer once, as a browser that kept it would, and then today's. */
const keptOnce = (old: unknown, now: unknown) => {
  let asked = 0;
  return () => ({ body: JSON.stringify(asked++ ? now : old) });
};

test('[B1] what a course leads to is shown for all programs, without choosing one', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2');
  const leads = region(page, 'After this course');
  await expect(leads.getByRole('link', { name: /^CCINFOM/ })).toContainText('6 programs, ID 119–125');
  await expect(leads.getByRole('link', { name: /^CCDSALG/ })).toContainText('Data Structures and Algorithms');
  await expect(leads.getByRole('listitem').filter({ hasText: 'CCDSALG' })).toContainText('Needs this course taken');
  await expect(page.getByRole('combobox')).toHaveCount(0);
});
test('[B2] courses look like on a flowchart: the same box, in the same size', async ({ page }) => {
  await api(page);
  const size = async (path: string, name: RegExp, role: 'link' | 'button') => {
    await page.goto(path);
    const box = page.getByRole(role, { name }).first().locator('xpath=descendant-or-self::*[contains(@class, "w-course-w")]');
    return box.evaluate((e: HTMLElement) => [e.offsetWidth, e.offsetHeight, getComputedStyle(e).borderRadius, getComputedStyle(e).backgroundColor]);
  };
  const chart = await size('/flowchart?program=BSCS-ST&id=123', /^CCPROG1,/, 'button');
  expect(await size('/courses?q=CCPROG2', /^CCPROG2/, 'link')).toEqual(chart);
  expect(await size('/course?code=CCPROG2', /^CCPROG1/, 'link')).toEqual(chart);
  expect(await size('/course?code=CCPROG2', /^CCINFOM/, 'link')).toEqual(chart);
});
test('[B3] answers kept from before units are asked for again, so the boxes have them at once', async ({ page }) => {
  const [course, list] = [JSON.parse(contract('course-CCPROG2')), JSON.parse(contract('courses'))];
  await api(page, {
    '/v1/courses/CCPROG2': keptOnce({ ...course, requires: undefined, requiredBy: withoutUnits(course.requiredBy) }, course),
    '/v1/courses': keptOnce({ ...list, items: withoutUnits(list.items) }, list),
  });
  await page.goto('/course?code=CCPROG2');
  await expect(region(page, 'Before this course').getByRole('link', { name: 'CCPROG1, Logic Formulation and Introductory Programming, 3 units', exact: true })).toBeVisible();
  await expect(region(page, 'After this course').getByRole('link', { name: /^CCINFOM, Information Management, 3 units/ })).toBeVisible();
  await page.goto('/courses');
  await expect(page.getByRole('list', { name: 'Courses' }).getByRole('link', { name: /^ABPSYCH, 3 units/ })).toBeVisible();
});
test('[B4] a course that leads nowhere says so', async ({ page }) => {
  await api(page, { '/v1/courses/LAST': () => ({ body: JSON.stringify({ ...JSON.parse(contract('course-CCPROG2')), code: 'LAST', requiredBy: [] }) }) });
  await page.goto('/course?code=LAST');
  await expect(region(page, 'After this course').getByText('No other course needs it.')).toBeVisible();
});
for (const [name, viewport] of [['phone', { width: 320, height: 700 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B5] the boxes fit a ${name} and have no accessibility violations, in the list and on a course page`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    for (const path of ['/courses?q=CCPROG2', '/course?code=CCPROG2']) {
      await page.goto(path);
      await page.getByRole('main').getByRole('link', { name: /^CCPROG/ }).first().waitFor();
      expect([path, await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([path, 0, []]);
    }
  });
