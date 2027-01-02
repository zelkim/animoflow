import { expect, test, type Page } from '@playwright/test';
import { api, course, giveGrade } from './api';

const row = (page: Page, code: string) => page.getByRole('row').filter({ has: page.getByRole('button', { name: code, exact: true }) });
const fill = (page: Page, code: string) => row(page, code).getByRole('cell').first().evaluate((c) => getComputedStyle(c).backgroundColor);
const open = async (page: Page) => {
  await api(page);
  await page.goto('/mine/edit?program=BSCS-ST&id=123&view=checklist');
  await row(page, 'CCPROG1').waitFor();
};

test('[B1] a grade colors its course by how it went, in the checklist and on the flowchart', async ({ page }) => {
  await open(page);
  const plain = await fill(page, 'LCC..02');
  for (const [code, grade, color] of [['CCPROG1', '3.0', 'lime'], ['MTH101A', 'Failed', 'red'], ['LCC..01', 'Withdrawn', 'orange'], ['NSTP101', 'Taking now', 'blue']] as const) {
    await giveGrade(page, `Grade for ${code}`, grade);
    await expect(row(page, code)).toContainText(`, ${color}`);
  }
  expect(new Set([plain, ...(await Promise.all(['CCPROG1', 'MTH101A', 'LCC..01', 'NSTP101'].map((c) => fill(page, c))))]).size).toBe(5);
  await page.getByRole('tab', { name: 'Flowchart' }).click();
  await expect(course(page, 'MTH101A')).toHaveAccessibleName(/red/);
});

test('[B2] a color the student picked stays, and clearing the grade clears its color', async ({ page }) => {
  await open(page);
  await row(page, 'CCPROG1').getByRole('button', { name: 'CCPROG1', exact: true }).click();
  await page.getByRole('radio', { name: 'Pink' }).check({ force: true });
  await giveGrade(page, 'Grade for CCPROG1', '0.0');
  await expect(row(page, 'CCPROG1')).toContainText(', pink');
  await giveGrade(page, 'Grade for MTH101A', '4.0');
  await expect(row(page, 'MTH101A')).toContainText(', lime');
  await page.getByRole('button', { name: 'Grade for MTH101A, 4.0' }).click();
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(row(page, 'MTH101A')).not.toContainText(', lime');
  await expect(page.getByRole('button', { name: 'Grade for MTH101A, none' })).toBeFocused();
});

test('[B3] the badge is solid, so the color of the row never shows through', async ({ page }) => {
  await open(page);
  await giveGrade(page, 'Grade for CCPROG1', '3.0');
  const badge = page.getByRole('button', { name: 'Grade for CCPROG1, 3.0' });
  const alpha = await badge.evaluate((b) => {
    const shown = [b, ...b.querySelectorAll('*')].map((e) => getComputedStyle(e).backgroundColor).find((c) => c !== 'rgba(0, 0, 0, 0)') ?? '';
    const canvas = new OffscreenCanvas(1, 1).getContext('2d');
    if (!canvas) return 0;
    canvas.fillStyle = shown;
    canvas.fillRect(0, 0, 1, 1);
    return canvas.getImageData(0, 0, 1, 1).data[3];
  });
  expect([alpha, ((await row(page, 'CCPROG1').getByRole('cell').last().boundingBox())?.width ?? 999) <= 72]).toEqual([255, true]);
});
