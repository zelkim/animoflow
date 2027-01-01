import { expect, test, type Page } from '@playwright/test';
import { api, choose } from './api';

// Playwright hides scrollbars. People see them, and they take room, so here they stay.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

const id = (page: Page) => page.getByRole('combobox', { name: 'ID number' });
const home = async (page: Page) => {
  await api(page);
  await page.goto('/');
  await page.getByRole('button', { name: /^Computer Studies/ }).waitFor();
};
/** Where things start and how wide they are. */
const places = (page: Page) => page.evaluate(() => ['h1', '[role=searchbox]', '[role=combobox]'].map((s) => {
  const { x, width } = document.querySelector(s)!.getBoundingClientRect();
  return [s, Math.round(x * 10) / 10, Math.round(width * 10) / 10];
}));
const fill = (page: Page) => id(page).evaluate((el) => getComputedStyle(el).backgroundColor);

for (const [name, height] of [['fits the window', 900], ['has to scroll', 480]] as const)
  test(`[R1] on a page that ${name}, nothing moves sideways when a list opens, an option is chosen or a college opens`, async ({ page }) => {
    await page.setViewportSize({ width: 1000, height });
    await home(page);
    const before = await places(page);
    await id(page).click();
    await page.getByRole('listbox').waitFor();
    expect(await places(page)).toEqual(before);
    await page.keyboard.press('Escape');
    await choose(page, 'ID number', 'ID 123');
    expect(await places(page)).toEqual(before);
    await page.getByRole('button', { name: /^Liberal Arts/ }).click();
    await page.getByRole('link', { name: 'PSM-MKT' }).waitFor();
    expect(await places(page)).toEqual(before);
  });

test('[B1] with Any chosen the dropdown has no background, and an ID number brings its own tint', async ({ page }) => {
  await home(page);
  await page.mouse.move(0, 0);
  const none = await fill(page);
  expect(none).toMatch(/^(transparent|rgba\(0, 0, 0, 0\))$/);
  await choose(page, 'ID number', 'ID 123');
  await page.mouse.move(0, 0);
  const first = await fill(page);
  await choose(page, 'ID number', 'ID 124');
  await page.mouse.move(0, 0);
  const second = await fill(page);
  expect(new Set([none, first, second]).size).toBe(3);
});

test('[B2] the logo is above the title and in the header of every page', async ({ page }) => {
  await home(page);
  const logo = page.getByRole('main').locator('[data-logo=lg]');
  const [mark, title] = [await logo.boundingBox(), await page.getByRole('heading', { level: 1 }).boundingBox()];
  if (!mark || !title) throw new Error('not on screen');
  expect(mark.y + mark.height).toBeLessThanOrEqual(title.y);
  expect(Math.abs(mark.x + mark.width / 2 - title.x - title.width / 2)).toBeLessThan(2);
  for (const path of ['/', '/mine', '/submit', '/privacy']) {
    await page.goto(path);
    await expect(page.getByRole('banner').getByRole('link', { name: 'animoflow' }).locator('[data-logo=sm]')).toBeVisible();
  }
});

for (const width of [700, 1300])
  test(`[B3] in a window ${width} pixels wide, a dropdown has the type and height of a small button, and its options are semibold`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/design');
    await page.locator('#Select [role=combobox]').first().click();
    await page.getByRole('option').first().waitFor();
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => null))).then(() => null));
    const look = (selector: string) => page.locator(selector).first().evaluate((el) => {
      const { fontFamily, fontSize, fontWeight } = getComputedStyle(el);
      return [fontFamily, fontSize, fontWeight, Math.round(el.getBoundingClientRect().height)];
    });
    const button = await look('#preview-button-small button');
    expect([await look('#Select [role=combobox]'), await look('[role=option]')]).toEqual([button, [button[0], button[1], '600', button[3]]]);
  });
