import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.goto('/design');
  await page.locator('#preview-notice-info').waitFor();
};
const look = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const { borderTopColor, backgroundColor } = getComputedStyle(el);
    return { edge: borderTopColor, filled: backgroundColor !== 'rgba(0, 0, 0, 0)' };
  });

for (const [name, selector] of [
  ...['info', 'success', 'warning', 'danger'].map((tone) => [`a notice (${tone})`, `#preview-notice-${tone} :is([role=status], [role=alert])`] as const),
  ['a panel', '#preview-panel-default section'] as const,
])
  test(`[B1] without a border, ${name} stands out by its fill`, async ({ page }) => {
    await open(page);
    expect(await look(page, selector)).toEqual({ edge: 'rgba(0, 0, 0, 0)', filled: true });
  });

for (const id of ['emptystate-first-use', 'emptystate-search-found-none', 'emptystate-all-done', 'errorstate-our-fault', 'errorstate-offline'])
  test(`[B2] a 48 pixel icon stands above the title of ${id}`, async ({ page }) => {
    await open(page);
    const place = page.locator(`#preview-${id}`);
    expect(await place.locator('svg').count()).toBeGreaterThan(0);
    const icon = await place.locator('svg').first().boundingBox();
    const title = await place.locator(id.startsWith('empty') ? 'h3' : '[role=alert] p').first().boundingBox();
    expect([icon?.width, icon?.height, (icon?.y ?? 0) + (icon?.height ?? 0) < (title?.y ?? 0)]).toEqual([48, 48, true]);
  });
