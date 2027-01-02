import { expect, test, type Page } from '@playwright/test';
import { api, course, openChart } from './api';

const at = async (page: Page, code = 'CCPROG2') => {
  const box = await course(page, code).boundingBox();
  if (!box) throw new Error(`${code} is not on the page`);
  return box;
};
/** Turns the wheel over a course, and says how far that course moved and how much larger it got. */
const turn = async (page: Page, keys: string[], amount: number, code = 'CCPROG2') => {
  const before = await at(page, code);
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  for (const key of keys) await page.keyboard.down(key);
  await page.mouse.wheel(0, amount);
  for (const key of keys) await page.keyboard.up(key);
  await expect.poll(async () => JSON.stringify(await at(page, code))).not.toBe(JSON.stringify(before));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const after = await at(page, code);
  const middle = (b: typeof before) => [b.x + b.width / 2, b.y + b.height / 2] as const;
  const [[x1, y1], [x2, y2]] = [middle(before), middle(after)];
  // + 0 turns -0 into 0.
  return { x: Math.round(x2 - x1) + 0, y: Math.round(y2 - y1) + 0, larger: Number((after.width / before.width).toFixed(2)) };
};

test('[B1] the wheel moves the chart up and down, and with Shift left and right, at the same zoom', async ({ page }) => {
  await api(page);
  await openChart(page);
  expect(await turn(page, [], 80)).toEqual({ x: 0, y: -80, larger: 1 });
  expect(await turn(page, ['Shift'], 60)).toEqual({ x: -60, y: 0, larger: 1 });
  expect(await turn(page, ['Shift'], -60)).toEqual({ x: 60, y: 0, larger: 1 });
});

for (const key of ['Control', 'Alt'])
  test(`[I1] with ${key} the wheel zooms, and the course under the mouse stays there`, async ({ page }) => {
    await api(page);
    await openChart(page);
    const near = await turn(page, [key], -100);
    expect([Math.abs(near.x) <= 1, Math.abs(near.y) <= 1, near.larger > 1.05]).toEqual([true, true, true]);
    expect((await turn(page, [key], 100)).larger).toBeLessThan(0.95);
  });

test('[I2] the page itself never scrolls and stays open, even where it is longer than the window', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 500 });
  await api(page);
  await openChart(page);
  const address = page.url();
  for (const keys of [[], ['Shift'], ['Alt']]) await turn(page, keys, 40, 'CCPROG1');
  expect([await page.evaluate(() => [window.scrollX, window.scrollY]), page.url()]).toEqual([[0, 0], address]);
});

for (const path of ['/mine/edit?program=BSCS-ST&id=123', '/submit/edit?program=BSCS-ST&id=123'])
  test(`[B2] the wheel does the same on ${path.split('?')[0]}, and the side names the keys`, async ({ page }) => {
    await api(page);
    await page.goto(path);
    await course(page, 'CCPROG2').waitFor();
    expect(await turn(page, ['Shift'], 50)).toEqual({ x: -50, y: 0, larger: 1 });
    expect((await turn(page, ['Alt'], -100)).larger).toBeGreaterThan(1.05);
    await expect(page.getByText('Hold Shift to go left and right, and Ctrl or Alt to zoom')).toBeVisible();
  });

test('[B3] the keys are named for a mouse, and not on a touch screen', async ({ page, browser }) => {
  const keys = /^Scroll to move up and down/;
  await api(page);
  await openChart(page);
  await expect(page.getByText(keys)).toBeVisible();
  const phone = await (await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } })).newPage();
  await api(phone);
  await openChart(phone);
  await expect(phone.getByText('How to read it')).toBeVisible();
  await expect(phone.getByText(keys)).toHaveCount(0);
});
