import { expect, test, type Page } from '@playwright/test';
import { api, violations } from './api';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const place = async (page: Page) => (await nav(page).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
const SIZES = [{ width: 320, height: 640 }, { width: 375, height: 812 }] as const;

for (const size of SIZES)
  test(`[B1] on a phone ${size.width} wide, the name has one row and the links are a bar at the bottom`, async ({ page }) => {
    await page.setViewportSize(size);
    await api(page);
    await page.goto('/courses');
    expect((await page.getByRole('banner').boundingBox())?.height).toBeLessThan(60);
    const bar = await place(page);
    expect([bar.x, bar.width, Math.round(bar.y + bar.height)]).toEqual([0, size.width, size.height]);
    const links = nav(page).getByRole('link');
    await expect(links).toHaveText(['Programs', 'Courses', 'My Flowcharts']);
    const boxes = await links.evaluateAll((all) => all.map((a) => a.getBoundingClientRect()).map((r) => [r.height >= 44, r.width >= 44, r.left >= 0 && r.right <= window.innerWidth]));
    expect(boxes).toEqual(Array(3).fill([true, true, true]));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
  });
test('[B2] every page is one tap away, and the bar marks where you are', async ({ page }) => {
  await page.setViewportSize(SIZES[1]);
  await api(page);
  await page.goto('/');
  for (const [name, path] of [['Courses', '/courses'], ['My Flowcharts', '/mine'], ['Programs', '/']] as const) {
    await nav(page).getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(nav(page).locator('[aria-current="page"]')).toHaveText(name);
  }
});
for (const path of ['/', '/courses', '/course?code=CCPROG2', '/mine', '/privacy', '/flowchart?program=BSCS-ST&id=123'])
  test(`[B3] the bar covers nothing at the end of ${path}, also for someone using the keyboard`, async ({ page }) => {
    await page.setViewportSize(SIZES[1]);
    await api(page);
    await page.goto(path);
    await page.getByRole('main').getByRole('heading').first().waitFor();
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const { y } = await place(page);
    expect(await page.getByRole('main').evaluate((main) => main.getBoundingClientRect().bottom)).toBeLessThanOrEqual(y + 1);
    await page.evaluate(() => window.scrollTo(0, 0));
    const hidden = await page.getByRole('main').evaluate((main, top) => {
      const found: string[] = [];
      for (const e of main.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')) {
        if (e.closest('.react-flow') || !e.checkVisibility()) continue;
        e.focus();
        const r = e.getBoundingClientRect();
        if (document.activeElement === e && r.bottom > top + 1 && r.height < 200) found.push(e.textContent ?? '');
      }
      return found;
    }, y);
    expect(hidden).toEqual([]);
  });
test('[B4] neither Submit nor Design is in the header, and both pages still open', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSCS-ST&id=123');
  await expect(nav(page).getByRole('link', { name: /Submit|Design/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Suggest a correction' })).toHaveAttribute('href', /^\/submit\/edit/);
  await page.goto('/submit');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/design');
  await expect(page.getByRole('navigation', { name: 'Components' })).toBeVisible();
});
for (const width of [768, 1280])
  test(`[I1] at ${width} wide the links stay beside the name, without icons`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await api(page);
    await page.goto('/courses');
    const [name, bar] = [await page.getByRole('link', { name: 'animoflow' }).boundingBox(), await place(page)];
    if (!name) throw new Error('not on screen');
    expect([bar.x > name.x + name.width, bar.y < 20]).toEqual([true, true]);
    expect((await page.getByRole('banner').boundingBox())?.height).toBeLessThan(60);
    await expect(nav(page).locator('svg:visible')).toHaveCount(0);
  });
test('[B5] the bar has no accessibility violations', async ({ page }) => {
  await page.setViewportSize(SIZES[0]);
  await api(page);
  for (const path of ['/', '/course?code=CCPROG2']) {
    await page.goto(path);
    await page.getByRole('main').getByRole('heading').first().waitFor();
    expect(await violations(page)).toEqual([]);
  }
});
