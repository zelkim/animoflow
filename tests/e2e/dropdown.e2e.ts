import { expect, test, type Page } from '@playwright/test';
import { api, course, violations } from './api';

const id = (page: Page) => page.getByRole('combobox', { name: 'ID number' });
const list = (page: Page) => page.getByRole('listbox');
const home = async (page: Page) => {
  await api(page);
  await page.goto('/');
  await page.getByRole('button', { name: /^Computer Studies/ }).waitFor();
};

test('[B1] the keyboard alone can open a dropdown, move by arrows or typing, choose, and leave', async ({ page }) => {
  await home(page);
  await id(page).focus();
  await page.keyboard.press('Enter');
  await expect(list(page)).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(id(page)).toHaveText('ID 126');
  await expect(id(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await list(page).waitFor();
  await page.keyboard.type('ID 11');
  await expect(page.getByRole('option', { name: 'ID 119' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(id(page)).toHaveText('ID 119');
  await expect(id(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await list(page).waitFor();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(list(page)).toBeHidden();
  await expect(id(page)).toHaveText('ID 119');
  await expect(id(page)).toBeFocused();
});

for (const [name, viewport] of [['phone', { width: 375, height: 560 }], ['desktop', { width: 1280, height: 600 }]] as const)
  test(`[B2] on a ${name}, a long list stays on screen, scrolls inside, and is accessible`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/submit/edit?program=BSCS-ST&id=123');
    await course(page, 'CCPROG1').click();
    const box = page.getByRole('combobox', { name: 'Course to add' });
    await box.scrollIntoViewIfNeeded();
    await box.click();
    const last = page.getByRole('option').last();
    const frame = await list(page).boundingBox();
    if (!frame) throw new Error('not on screen');
    expect([frame.x >= 0, frame.y >= 0, frame.x + frame.width <= viewport.width, frame.y + frame.height <= viewport.height]).toEqual([true, true, true, true]);
    await expect(last).not.toBeInViewport();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))).then(() => null));
    expect(await violations(page)).toEqual([]);
  });

test('[B3] no page uses the browser\'s own dropdown', async ({ page }) => {
  await home(page);
  expect(await page.locator('select').count()).toBe(0);
  for (const path of ['/flowchart?program=BSCS-ST&id=123', '/mine/edit?program=BSCS-ST&id=123', '/submit/edit?program=BSCS-ST&id=123']) {
    await page.goto(path);
    await course(page, 'CCPROG1').click();
    expect([path, await page.locator('select').count()]).toEqual([path, 0]);
  }
});

test('[B4] fields, dropdowns and secondary buttons have no visible line, and stand out by their fill', async ({ page }) => {
  await page.goto('/design');
  await page.locator('#preview-input-filled input').waitFor();
  const look = (selector: string) => page.locator(selector).first().evaluate((el) => {
    const { borderTopColor, backgroundColor } = getComputedStyle(el);
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const alpha = (color: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data[3] ?? 0;
    };
    return [alpha(borderTopColor) === 0, alpha(backgroundColor) >= 20];
  });
  const fields = ['#preview-input-filled input', '#preview-textarea-filled textarea', '#Select [role=combobox]', '#SearchField input', '#preview-button-small button', '#FileButton label'];
  expect(await Promise.all(fields.map(look))).toEqual(fields.map(() => [true, true]));
  expect(await look('#preview-input-invalid input')).toEqual([false, true]);
});
