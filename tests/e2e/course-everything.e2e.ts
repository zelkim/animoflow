import { expect, test, type Page } from '@playwright/test';
import { api, contract, violations } from './api';

const needs = (page: Page) => page.getByRole('region', { name: 'Required to take' });
const program = (n: number) => ({ program: `P${n}`, programName: `Bachelor of Science in Subject ${n}`, batchIds: ['123', '125'] });
/** A course that requires something else in each of five groups of 20 programs. */
const varied = JSON.stringify({
  ...JSON.parse(contract('course-CSMATH1')), code: 'VARIED', programs: Array.from({ length: 100 }, (_, n) => program(n + 100)),
  variants: Array.from({ length: 5 }, (_, v) => ({ title: 'Varied', units: 3, unitType: 'academic', sharesUnitsWith: [], pre: Array.from({ length: 8 - v }, (_x, i) => `PRE${v}${i}`), softPre: [], coreq: [], preNotes: '', checklistCount: 40, usedBy: Array.from({ length: 20 }, (_x, n) => ({ ...program(v * 20 + n + 100), terms: [] })) })),
});
const open = async (page: Page) => {
  await api(page, { '/v1/courses/VARIED': () => ({ body: varied }) });
  await page.goto('/course?code=VARIED');
  await needs(page).waitFor();
};

test('[B1] every set of requirements is shown with its programs and IDs, without choosing anything', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CSMATH1');
  await expect(needs(page).getByRole('link', { name: 'MTH101A, Foundation Course in Mathematics, 5 units', exact: true })).toHaveCount(2);
  await expect(needs(page).getByRole('link', { name: 'BASMATH, Basic Math for the Sciences, 5 units', exact: true })).toHaveCount(1);
  await expect(needs(page)).toContainText('BSIET-GD (ID');
  await expect(needs(page).getByRole('combobox')).toHaveCount(0);
});
test('[B2] a course that requires nothing anywhere says so once', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=FDNACCT&program=BSA&id=123');
  await expect(needs(page).getByText('Nothing, in any program. It can be taken right away.')).toHaveCount(1);
  await expect(needs(page).getByRole('button')).toHaveCount(0);
});
test('[B3] long lists show their first few, and the rest from where the keyboard is', async ({ page }) => {
  await open(page);
  await expect(needs(page).getByRole('link', { name: /^PRE0/ })).toHaveCount(6);
  await expect(needs(page).getByRole('link', { name: /^PRE3/ })).toHaveCount(0);
  await needs(page).getByRole('button', { name: 'View 2 more' }).last().click();
  await expect(needs(page).getByRole('link', { name: 'PRE30', exact: true })).toBeFocused();
  await expect(needs(page).getByRole('link', { name: 'PRE40', exact: true })).toBeVisible();
  await expect(needs(page).getByText('P100 (ID 123, 125)')).toBeVisible();
  await expect(needs(page).getByText('P119 (ID 123, 125)')).toHaveCount(0);
  await needs(page).getByRole('button', { name: 'View 8 more' }).first().click();
  await expect(needs(page).getByText('P119 (ID 123, 125)')).toBeVisible();
});
for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B4] a course with many versions fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    await needs(page).getByRole('link').first().waitFor();
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
