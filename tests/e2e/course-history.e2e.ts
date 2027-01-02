import { expect, test } from '@playwright/test';
import { api, violations } from './api';

test('[B1] a renamed course leads to its old code, and the old code back to it', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=ACCREME');
  await expect(page.getByText('Was ACCTREM before')).toBeVisible();
  await expect(page.getByText('ID 116 to 117', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'ACCTREM', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ACCTREM');
  await expect(page.getByText('ID 115 or earlier', { exact: true })).toBeVisible();
  await expect(page.getByText('Now ACCREME')).toBeVisible();
  await page.getByRole('link', { name: 'ACCREME', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ACCREME');
});
test('[B2] a code that shares its name with another is offered beside it, and a course with one code says nothing', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=LBYCALC');
  await expect(page.getByText('Also offered as LBYC121')).toBeVisible();
  await expect(page.getByText(/^(Was|Now) /)).toHaveCount(0);
  await page.goto('/course?code=CCPROG2&program=BSCS-ST&id=123');
  await expect(page.getByRole('definition').filter({ hasText: /^3$/ })).toBeVisible();
  await expect(page.getByText(/^(Was|Now|Also offered as) /)).toHaveCount(0);
});
test('[B3] the list shows the code a course had before', async ({ page }) => {
  await api(page);
  await page.goto('/courses?q=ACCREME');
  await expect(page.getByRole('list', { name: 'Courses' }).getByRole('link', { name: /^ACCREME/ })).toContainText('Was ACCTREM before');
});
test('[B4] the programs of a course are named', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2&program=BSCS-ST&id=123');
  await expect(page.getByRole('region', { name: 'Programs' }).getByRole('link', { name: /^BSCS-ST/ })).toContainText('Computer Science Major in Software Technology');
});
for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B5] a renamed course fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/course?code=ACCREME');
    await page.getByText('Was ACCTREM before').waitFor();
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
