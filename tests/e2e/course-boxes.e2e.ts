import { expect, test, type Page } from '@playwright/test';
import { api, contract, violations } from './api';

const region = (page: Page, name: string) => page.getByRole('region', { name });
/** animoAPI as it will be: with the units of the courses in lists. */
const units = { units: 3, unitType: 'academic' };
const later = () => {
  const course = JSON.parse(contract('course-CCPROG2'));
  return { body: JSON.stringify({ ...course, requires: [{ code: 'CCPROG1', title: 'Logic Formulation', ...units }], requiredBy: course.requiredBy.map((c: object) => ({ ...c, ...units })) }) };
};

test('[B1] what a course leads to is shown for all programs, without choosing one', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2');
  const leads = region(page, 'Pre-requisite to');
  await expect(leads.getByRole('link', { name: /^CCINFOM/ })).toContainText('6 programs, ID 119–125');
  await expect(leads.getByRole('link', { name: /^CCDSALG/ })).toContainText('Data Structures and Algorithms');
  await expect(leads.getByText('Has to be taken for')).toBeVisible();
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
test('[B3] units show up in the boxes as soon as animoAPI sends them', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2');
  await expect(region(page, 'Required to take').getByRole('link', { name: 'CCPROG1', exact: true })).toBeVisible();
  await expect(page.getByText('not set')).toHaveCount(0);
  await page.unrouteAll();
  await api(page, { '/v1/courses/CCPROG2': later });
  await page.reload();
  await expect(region(page, 'Required to take').getByRole('link', { name: 'CCPROG1, Logic Formulation, 3 units' })).toBeVisible();
  await expect(region(page, 'Pre-requisite to').getByRole('link', { name: /^CCINFOM, 3 units/ })).toBeVisible();
});
test('[B4] a course that leads nowhere says so', async ({ page }) => {
  await api(page, { '/v1/courses/LAST': () => ({ body: JSON.stringify({ ...JSON.parse(contract('course-CCPROG2')), code: 'LAST', requiredBy: [] }) }) });
  await page.goto('/course?code=LAST');
  await expect(region(page, 'Pre-requisite to').getByText('No other course needs it.')).toBeVisible();
});
for (const [name, viewport] of [['phone', { width: 320, height: 700 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B5] the boxes fit a ${name} and have no accessibility violations, in the list and on a course page`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page, { '/v1/courses/CCPROG2': later });
    for (const path of ['/courses?q=CCPROG2', '/course?code=CCPROG2']) {
      await page.goto(path);
      await page.getByRole('main').getByRole('link', { name: /^CCPROG/ }).first().waitFor();
      expect([path, await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([path, 0, []]);
    }
  });
