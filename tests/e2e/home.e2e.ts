import { expect, test, type Page } from '@playwright/test';
import { api, choose, course, openChart, violations } from './api';

const search = (page: Page) => page.getByRole('searchbox', { name: 'Find a program' });
const results = (page: Page) => page.getByRole('list', { name: 'Matching programs' }).getByRole('link');
const home = async (page: Page) => {
  await api(page);
  await page.goto('/');
  await page.getByRole('button', { name: /^Computer Studies/ }).waitFor();
};

test('[B1] before searching, the page shows colleges and no programs, and fits one screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await home(page);
  await expect(page.getByRole('button', { name: /programs$/ })).toHaveCount(4);
  await expect(page.getByRole('main').getByRole('link', { name: /BS|AB/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThan(80);
});

test('[B2] the search is centered and the largest control on the page', async ({ page }) => {
  await home(page);
  const [box, select, width] = [await search(page).boundingBox(), await page.getByLabel('Your ID number').boundingBox(), await page.evaluate(() => document.documentElement.clientWidth)];
  if (!box || !select) throw new Error('not on screen');
  expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(2);
  expect(box.height).toBeGreaterThan(select.height);
  expect(box.width).toBeGreaterThan(select.width);
});

test('[B11] results, college lists and double degrees each show the icon of their subject', async ({ page }) => {
  await home(page);
  await search(page).fill('psychology');
  await expect(results(page).first().locator('svg.lucide-brain')).toBeVisible();
  await search(page).fill('');
  await page.getByRole('button', { name: /^Liberal Arts/ }).click();
  await expect(page.getByRole('link', { name: 'AB-CAM' }).locator('svg.lucide-speech')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: /^Psychology/ }).locator('svg.lucide-brain')).toBeVisible();
});

test('[B3] typing shows the first 8 matches, and the rest on request', async ({ page }) => {
  await home(page);
  await search(page).fill('business');
  await expect(results(page)).toHaveCount(8);
  await expect(page.getByRole('status')).toContainText('21 programs');
  await expect(page.getByRole('button', { name: /^Computer Studies/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show all 21' }).click();
  await expect(results(page)).toHaveCount(21);
  await search(page).fill('psychology');
  await expect(results(page)).toHaveCount(8);
});

test('[B4] Enter opens the first match, and does nothing when there is none', async ({ page }) => {
  await home(page);
  await search(page).fill('zzz');
  await search(page).press('Enter');
  await expect(page.getByRole('heading', { name: 'No programs match “zzz”' })).toBeVisible();
  await choose(page, 'Your ID number', 'ID 123');
  await search(page).fill('bscs-st');
  await search(page).press('Enter');
  await expect(page).toHaveURL(/\/flowchart\?program=BSCS-ST&id=123$/);
});

test('[B5] clearing the search brings the colleges back', async ({ page }) => {
  await home(page);
  await search(page).fill('bsa');
  await results(page).first().waitFor();
  await search(page).press('Escape');
  await expect(page.getByRole('button', { name: /programs$/ })).toHaveCount(4);
});

test('[B6] a double degree can be opened from the row of its first degree, by keyboard', async ({ page }) => {
  await home(page);
  await page.getByRole('button', { name: /^Liberal Arts/ }).focus();
  await page.keyboard.press('Enter');
  const row = page.getByRole('listitem').filter({ hasText: /^Psychology/ });
  await expect(row.getByRole('link')).toHaveText(['PSM-ADV', 'PSM-APC', 'PSM-BSA', 'PSM-ENT', 'PSM-FIN', 'PSM-LGL', 'PSM-MGT', 'PSM-MKT']);
  await row.getByRole('link', { name: 'PSM-MKT' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/program=PSM-MKT/);
});

test('[B7] the ID number is remembered for the next visit, until any ID is chosen', async ({ page }) => {
  await home(page);
  await choose(page, 'Your ID number', 'ID 123');
  await page.reload();
  await expect(page.getByLabel('Your ID number')).toHaveText('ID 123');
  await choose(page, 'Your ID number', 'Any, show the newest');
  await page.reload();
  await page.getByRole('button', { name: /^Computer Studies/ }).waitFor();
  await expect(page.getByLabel('Your ID number')).toHaveText('Any, show the newest');
});

test('[B8] the last opened flowcharts are one click away, and can be forgotten', async ({ page }) => {
  await api(page);
  await openChart(page, 'BSA');
  await openChart(page);
  await page.goto('/flowchart?program=NOPE&id=123');
  await page.getByRole('heading', { name: 'No such flowchart' }).waitFor();
  await page.goto('/');
  const last = page.getByRole('list', { name: 'Last opened' });
  await expect(last.getByRole('link')).toHaveText(['BSCS-ST, ID 123', 'BSA, ID 123']);
  await last.getByRole('link', { name: 'BSCS-ST, ID 123' }).click();
  await expect(course(page, 'CCPROG1')).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Forget these' }).click();
  await expect(last).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: /^Computer Studies/ }).waitFor();
  await expect(last).toHaveCount(0);
});

test('[B9] a program that exists, but not for the chosen ID number, says so and offers the others', async ({ page }) => {
  await home(page);
  await choose(page, 'Your ID number', 'ID 126');
  await search(page).fill('bscs-st');
  await expect(page.getByRole('heading', { name: 'Not for ID 126' })).toBeVisible();
  await page.getByRole('button', { name: 'Search every ID number' }).click();
  await expect(results(page).first()).toContainText('BSCS-ST');
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['small phone', { width: 320, height: 640 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B10] browsing, searching and an open college fit a ${name} and have no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const clean = async () => expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
    await home(page);
    await clean();
    await page.getByRole('button', { name: /^Liberal Arts/ }).click();
    await page.getByRole('link', { name: 'PSM-MKT' }).waitFor();
    await clean();
    await search(page).fill('business');
    await results(page).first().waitFor();
    await clean();
  });
