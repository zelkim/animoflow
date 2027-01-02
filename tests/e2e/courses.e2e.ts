import { expect, test, type Page } from '@playwright/test';
import { api, contract, violations } from './api';

const results = (page: Page) => page.getByRole('list', { name: 'Courses' }).getByRole('link');

test('[B1] the Courses tab lists courses and finds one by its name or code', async ({ page }) => {
  await api(page);
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Courses' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Courses' })).toBeVisible();
  await expect(results(page)).toHaveCount(50);
  await page.getByRole('button', { name: 'Show more' }).click();
  await expect(results(page)).toHaveCount(100);
  await page.getByRole('searchbox').fill('structured data');
  await expect(results(page)).toHaveCount(1);
  await expect(results(page)).toContainText('CCPROG2');
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('structured data');
  await results(page).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('CCPROG2');
});

test('[B2] a search that finds nothing repeats it and can be cleared', async ({ page }) => {
  await api(page);
  await page.goto('/courses?q=zzzz');
  await expect(page.getByText('No courses match “zzzz”')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).last().click();
  await expect(results(page)).toHaveCount(50);
});

test('[B3] a course page tells what it needs, what it leads to, where it is used and since when', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2&program=BSCS-ST&id=123');
  await expect(page.getByText('Programming with Structured Data Types').first()).toBeVisible();
  await expect(page.getByRole('definition').filter({ hasText: /^3$/ })).toBeVisible();
  await expect(page.getByText('ID 119 to 125', { exact: true })).toBeVisible();
  const needs = page.getByRole('region', { name: 'Before this course' });
  await expect(needs.getByRole('link', { name: 'CCPROG1, Logic Formulation and Introductory Programming, 3 units', exact: true })).toBeVisible();
  await expect(page.getByText('Year 1, Term 2', { exact: true }).first()).toBeVisible();
  await expect(needs.getByRole('combobox')).toHaveCount(0);
  const leads = page.getByRole('region', { name: 'After this course' });
  await expect(leads.getByRole('listitem')).toHaveCount(3);
  await expect(page.getByRole('region', { name: 'Programs' }).getByRole('link', { name: /^BSCS-ST/ })).toHaveAttribute('href', '/flowchart?program=BSCS-ST&id=125');
  await leads.getByRole('link', { name: /^CCPROG3/ }).click();
  await expect(page).toHaveURL(/\/course\?code=CCPROG3$/);
});

test('[B6] a course that does not exist says so and leads back to the list', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=NOPE');
  await expect(page.getByRole('heading', { name: 'No such course' })).toBeVisible();
  await page.getByRole('button', { name: 'See all courses' }).click();
  await expect(page).toHaveURL(/\/courses$/);
});

test('[B7] a course in very many programs lists some of them, and the rest on request', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=FDNACCT&program=BSA&id=123');
  const programs = page.getByRole('region', { name: 'Programs' });
  const arts = programs.getByRole('region', { name: /^Liberal Arts \(CLA\)/ });
  const total = JSON.parse(contract('course-FDNACCT')).programs.filter((p: { college: string }) => p.college === 'CLA').length;
  await expect(arts.getByRole('link')).toHaveCount(4);
  await arts.getByRole('button', { name: `View ${total - 4} more` }).click();
  await expect(arts.getByRole('link')).toHaveCount(total);
  await expect(arts.getByRole('link').nth(4)).toBeFocused();
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B8] the list and a course page fit a ${name} and have no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    for (const path of ['/courses', '/course?code=CCPROG2&program=BSCS-ST&id=123']) {
      await page.goto(path);
      await page.getByRole('main').getByRole('link').first().waitFor();
      expect([path, await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([path, 0, []]);
    }
  });
