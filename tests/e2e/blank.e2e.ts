import { expect, test, type Page } from '@playwright/test';
import { api, choose, course, giveGrade, violations } from './api';

const arrows = (page: Page) => page.locator('[data-arrow]');
const start = async (page: Page) => {
  await page.goto('/mine');
  await page.getByRole('button', { name: 'Create', exact: true }).first().click();
  await page.getByRole('button', { name: 'Start blank' }).click();
  await page.getByLabel('Program name').fill('My own plan');
  await page.getByLabel('ID number').fill('125');
  await page.getByRole('button', { name: 'Create flowchart' }).click();
  await expect(page.getByRole('heading', { name: 'No courses yet' })).toBeVisible();
};
const add = async (page: Page, code: string, title: string) => {
  await page.getByRole('toolbar').getByRole('button', { name: 'Add a course' }).click();
  await page.getByLabel('Course code').fill(code);
  await page.getByLabel('Course code').press('Enter');
  await page.getByLabel('Title').fill(title);
  await expect(course(page, code)).toBeVisible();
};

test('[B1] a blank flowchart asks for a program and ID, and stores nothing until it has a course', async ({ page }) => {
  await api(page);
  await start(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('My own plan');
  await page.goto('/mine');
  await expect(page.getByRole('heading', { name: 'No flowcharts yet' })).toBeVisible();
  await start(page);
  await add(page, 'MATH1', 'Numbers');
  await expect(page.getByText('2025-2026').first()).toBeVisible();
  await page.goto('/mine');
  await page.getByRole('link', { name: /^My own plan.*1 course/ }).click();
  await expect(course(page, 'MATH1')).toBeVisible();
});

test('[B2] the form says what is missing', async ({ page }) => {
  await api(page);
  await page.goto('/mine');
  await page.getByRole('button', { name: 'Create', exact: true }).first().click();
  await page.getByRole('button', { name: 'Start blank' }).click();
  await page.getByLabel('ID number').fill('12');
  await page.getByLabel('Program name').fill('X');
  await page.getByLabel('Program name').blur();
  await expect(page.getByText('Use the three digits of an ID number, such as 125.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create flowchart' })).toBeDisabled();
  await page.getByRole('button', { name: 'Back to search' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
});

test('[B3] courses are connected, moved, colored, graded, renamed, removed and brought back', async ({ page }) => {
  await api(page);
  await start(page);
  await add(page, 'MATH1', 'Numbers');
  await add(page, 'MATH2', 'More numbers');
  await choose(page, 'Term', 'Year 1, Term 2');
  await expect(page.getByLabel('Course code')).toHaveValue('MATH2');
  await choose(page, 'Course to add', 'MATH1, Numbers');
  await expect(arrows(page)).toHaveCount(1);
  await giveGrade(page, 'Grade', '4.0');
  await expect(course(page, 'MATH2')).toHaveAccessibleName(/lime/);
  await page.getByLabel('Course code').fill('ALGEBRA');
  await page.getByLabel('Course code').press('Enter');
  await expect(course(page, 'ALGEBRA')).toHaveAccessibleName(/lime/);
  await page.getByRole('button', { name: 'Remove this course' }).click();
  await expect(arrows(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(course(page, 'ALGEBRA')).toBeVisible();
  await expect(arrows(page)).toHaveCount(1);
});

test('[B4] a code used twice is refused, and a circle of prerequisites is pointed out', async ({ page }) => {
  await api(page);
  await start(page);
  await add(page, 'AAA', 'First');
  await add(page, 'BBB', 'Second');
  await page.getByLabel('Course code').fill('AAA');
  await page.getByLabel('Course code').press('Enter');
  await expect(page.getByText('AAA is already in this flowchart.')).toBeVisible();
  await page.getByLabel('Course code').fill('BBB');
  await choose(page, 'Course to add', 'AAA, First');
  await page.getByRole('button', { name: 'Close details' }).click();
  await expect(page.getByText(/need each other in a circle/)).toHaveCount(0);
  await course(page, 'AAA').click();
  await choose(page, 'Course to add', 'BBB, Second');
  await page.getByRole('button', { name: 'Close details' }).click();
  await expect(page.getByText('AAA and BBB need each other in a circle. Remove one of the arrows.')).toBeVisible();
});

test('[B5] a shared link shows the same courses, says whose they are, and asks animoAPI for nothing', async ({ page, browser }) => {
  await api(page);
  await start(page);
  await add(page, 'MATH1', 'Numbers');
  await page.getByRole('button', { name: 'Close details' }).click();
  await expect(page.getByText(/your own flowchart, not of any program/i)).toBeVisible();
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByLabel('Link', { exact: true })).toHaveValue(/shared/);
  const link = await page.getByLabel('Link', { exact: true }).inputValue();
  const other = await (await browser.newContext()).newPage();
  const asked: string[] = [];
  other.on('request', (r) => r.url().includes('api.animo.li') && asked.push(r.url()));
  await other.goto(link);
  await expect(course(other, 'MATH1')).toBeVisible();
  await expect(other.getByText(/their own flowchart, not of any program/i)).toBeVisible();
  await expect(other.getByRole('button', { name: 'Add a course' })).toHaveCount(0);
  expect(asked).toEqual([]);
});

test('[B6] the checklist and an export have its courses', async ({ page }) => {
  await api(page);
  await start(page);
  await add(page, 'MATH1', 'Numbers');
  await page.getByRole('tab', { name: 'Checklist' }).click();
  await expect(page.getByRole('table', { name: 'Year 1, Term 1' })).toContainText('Numbers');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save PDF' }).click();
  expect((await download).suggestedFilename()).toBe('My-own-plan-125.pdf');
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B7] the form and the editor of a blank flowchart fit a ${name} and have no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/mine');
    await page.getByRole('button', { name: 'Create', exact: true }).first().click();
    await page.getByRole('button', { name: 'Start blank' }).click();
    expect(await violations(page)).toEqual([]);
    await start(page);
    await add(page, 'MATH1', 'Numbers');
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
