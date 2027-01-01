import { expect, test, type Page } from '@playwright/test';
import { api, choose, course, violations } from './api';

const header = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const card = (page: Page) => page.getByRole('link', { name: /^My BSCS-ST/ });
const make = async (page: Page) => {
  await page.goto('/mine/edit?program=BSCS-ST&id=123');
  await course(page, 'CCPROG2').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await page.keyboard.press('Escape');
};

test('[B1] the page is called My Flowcharts everywhere', async ({ page }) => {
  await api(page);
  await page.goto('/mine');
  await expect(header(page).getByRole('link', { name: 'My Flowcharts' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1, name: 'My Flowcharts' })).toBeVisible();
  await expect(page).toHaveTitle(/^My Flowcharts/);
  expect(await page.getByText(/my versions/i).count()).toBe(0);
});

test('[B2] Create finds a program in a small window and starts an own copy of it', async ({ page }) => {
  await api(page);
  await page.goto('/mine');
  await page.getByRole('button', { name: 'Create', exact: true }).first().click();
  const popover = page.getByRole('dialog', { name: 'New flowchart' });
  await expect(popover.getByRole('button', { name: /^Computer Studies/ })).toBeVisible();
  await choose(page, 'ID number', 'ID 123');
  await popover.getByRole('searchbox').fill('software technology');
  await popover.getByRole('link', { name: /^BSCS-ST/ }).click();
  await expect(page).toHaveURL(/\/mine\/edit\?program=BSCS-ST&id=123/);
  await expect(course(page, 'CCPROG1')).toBeVisible();
});

test('[B3] a click anywhere on a card opens that flowchart, and the card has no buttons', async ({ page }) => {
  await api(page);
  await make(page);
  await page.goto('/mine');
  const box = await card(page).boundingBox();
  expect([(box?.width ?? 0) > 200, (box?.height ?? 0) > 150]).toEqual([true, true]);
  await expect(page.getByRole('listitem').filter({ has: card(page) }).getByRole('button')).toHaveCount(0);
  await page.mouse.click((box?.x ?? 0) + (box?.width ?? 0) - 12, (box?.y ?? 0) + 12);
  await expect(course(page, 'CCPROG2')).toHaveAccessibleName(/blue/);
});

test('[B4] the danger zone in the side panel deletes a flowchart for good, after asking', async ({ page }) => {
  await api(page);
  await page.goto('/mine/edit?program=BSCS-ST&id=123');
  await course(page, 'CCPROG2').waitFor();
  await expect(page.getByRole('heading', { name: 'Danger zone' })).toHaveCount(0); // nothing is stored yet
  await make(page);
  await expect(page.getByRole('heading', { name: 'Danger zone' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete this flowchart' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete flowchart' }).click();
  await expect(page).toHaveURL(/\/mine$/);
  await expect(page.getByRole('heading', { name: 'No flowcharts yet' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'No flowcharts yet' })).toBeVisible();
});

for (const [name, viewport] of [['phone', { width: 375, height: 700 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B5] the Create window fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/mine');
    await page.getByRole('button', { name: 'Create', exact: true }).first().click();
    const popover = page.getByRole('dialog', { name: 'New flowchart' });
    await popover.getByRole('button', { name: /^Liberal Arts/ }).click();
    await popover.getByRole('link').first().waitFor();
    const box = await popover.boundingBox();
    expect([(box?.x ?? -1) >= 0, (box?.x ?? 0) + (box?.width ?? 9999) <= viewport.width, (box?.y ?? 0) + (box?.height ?? 9999) <= viewport.height]).toEqual([true, true, true]);
    expect(await violations(page)).toEqual([]);
  });
