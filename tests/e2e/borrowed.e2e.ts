import { expect, test, type Page } from '@playwright/test';
import { api as answers, contract, course, violations } from './api';

/** Today's program list, as if nobody had the BSA flowchart of ID 124 yet. */
const without124 = JSON.stringify({ items: JSON.parse(contract('programs')).items.map((p: { program: string; batchIds: string[] }) => (p.program === 'BSA' ? { ...p, batchIds: p.batchIds.filter((id) => id !== '124') } : p)) });
const api = (page: Page, override: Parameters<typeof answers>[1] = {}) => answers(page, { '/v1/programs': () => ({ body: without124 }), ...override });

const note = (page: Page) => page.getByRole('status').filter({ hasText: 'yoinked' });

test('[B1] an ID without a flowchart shows the closest one, marked in the dropdown and explained', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSA&id=123');
  await course(page, 'FDNACCT').waitFor();
  await expect(note(page)).toHaveCount(0);
  await page.getByRole('combobox', { name: 'ID number' }).click();
  const option = page.getByRole('option', { name: 'ID 124, borrowed from ID 123' });
  await expect(option.locator('svg')).toHaveCount(1);
  await expect(page.getByRole('option', { name: 'ID 125', exact: true }).locator('[data-caveat]')).toHaveCount(0);
  await option.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BSA, ID 124');
  await expect(course(page, 'FDNACCT')).toBeVisible();
  await expect(note(page)).toContainText('animoFlow does not have a copy of the ID 124 flowchart yet, so we yoinked the one from the closest batch, ID 123.');
});

test('[B2] the note can be dismissed for good, for that program and ID', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSA&id=124');
  await note(page).getByRole('button', { name: 'Dismiss' }).click();
  await expect(note(page)).toHaveCount(0);
  await page.reload();
  await course(page, 'FDNACCT').waitFor();
  await expect(note(page)).toHaveCount(0);
  await page.goto('/mine/edit?program=BSCS-ST&id=126');
  await expect(page.getByRole('heading', { name: 'No such flowchart' })).toBeVisible();
});

test('[B3] an own copy can start from a borrowed flowchart, and gets the real one once it exists', async ({ page }) => {
  let exists = false;
  const real = contract('checklist-BSA-123').replace('"batchId": "123"', '"batchId": "124"').replace('"batchId":"123"', '"batchId":"124"');
  await api(page, { '/v1/checklists/BSA/124': () => (exists ? { body: real } : { status: 404, body: contract('not-found') }) });
  await page.goto('/mine/edit?program=BSA&id=124');
  await course(page, 'FDNACCT').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await expect(note(page)).toBeVisible();
  exists = true;
  await page.reload();
  await expect(course(page, 'FDNACCT')).toHaveAccessibleName(/blue/);
  await expect(note(page)).toHaveCount(0);
});

test('[B4] an export of a borrowed flowchart names the ID it really is for', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSA&id=124');
  await course(page, 'FDNACCT').waitFor();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save PDF' }).click();
  expect((await download).suggestedFilename()).toBe('BSA-123.pdf');
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B5] a borrowed flowchart fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/flowchart?program=BSA&id=124');
    await note(page).waitFor();
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
