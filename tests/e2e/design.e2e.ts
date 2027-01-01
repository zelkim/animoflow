import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PHONE = { width: 375, height: 812 };
const DESKTOP = { width: 1280, height: 900 };
const TEMPLATES = ['appshell-with-side-navigation', 'appshell-hostile-data', 'canvaspage-full', 'canvaspage-hostile-data'];

const open = async (page: Page, path = '/design') => {
  await page.goto(path);
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]')); // interactive
};
const violations = async (page: Page) => {
  const { violations: found } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return found.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.failureSummary?.split('\n')[1]?.trim()}`));
};
const tooWide = (page: Page) =>
  page.evaluate(() => [
    ...(document.documentElement.scrollWidth > window.innerWidth ? [`page is ${document.documentElement.scrollWidth}px wide`] : []),
    ...[...document.querySelectorAll('[id^="preview-"]')].filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.id),
  ]);

const choose = (page: Page, theme: 'light' | 'dark') => page.addInitScript((t) => localStorage.setItem('theme', t), theme);

for (const theme of ['light', 'dark'] as const)
  for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const)
    test(`[B1] the ${theme} gallery has no accessibility violations on a ${name}`, async ({ page }) => {
      await choose(page, theme);
      await page.setViewportSize(viewport);
      await open(page);
      await page.getByRole('region', { name: 'Loading example' }).locator('[data-skeleton]').first().waitFor();
      expect(await violations(page)).toEqual([]);
    });

for (const [name, viewport] of [['phone', PHONE], ['desktop', DESKTOP]] as const) {
  test(`[B2] hostile data never spills out of a component on a ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    expect(await page.locator('[id^="preview-"]').count()).toBeGreaterThan(60);
    expect(await tooWide(page)).toEqual([]);
  });
  for (const slug of TEMPLATES)
    test(`[B3] the ${slug} page fits a ${name} and has no accessibility violations`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page, `/design/${slug}`);
      expect(await tooWide(page)).toEqual([]);
      expect(await violations(page)).toEqual([]);
    });
}

test('[B4] a button keeps its exact width while it is busy', async ({ page }) => {
  await open(page);
  const button = page.getByRole('button', { name: 'Save for 1.5 seconds' });
  const before = await button.boundingBox();
  await button.click();
  await expect(button).toHaveAttribute('aria-busy', 'true');
  expect((await button.boundingBox())?.width).toBe(before?.width);
});

test('[B5] a course box is 144 by 36 pixels, even with a 60-character code', async ({ page }) => {
  await open(page);
  const box = await page.locator('#preview-coursebox-hostile-data [title^="XXXX"]').boundingBox();
  expect([box?.width, box?.height]).toEqual([144, 36]);
});

test('[B6] the chosen theme is still there after a reload', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'false');
});

test('[B7] with reduced motion, a spinner fades instead of turning', async ({ page }) => {
  const animation = () => page.locator('#preview-spinner-silent span').first().evaluate((el) => getComputedStyle(el).animationName);
  await open(page);
  expect(await animation()).toBe('spin');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await animation()).toBe('breathe');
});

test('[B8] a dialog with hostile data fits a phone, and closes with the keyboard', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await open(page);
  const opener = page.locator('#preview-dialog-hostile-data').getByRole('button');
  await opener.focus();
  await page.keyboard.press('Enter');
  const box = await page.getByRole('dialog').boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= PHONE.width).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('[B9] every text on the page is set in Roboto', async ({ page }) => {
  await open(page);
  const fonts = await page.evaluate(() => [...new Set([...document.querySelectorAll('body *')].map((el) => getComputedStyle(el).fontFamily.split(',')[0]))]);
  expect(fonts).toEqual(['"Roboto Variable"']);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')));
  expect([...new Set(loaded)]).toEqual(['Roboto Variable']);
});

const PAIRS = [
  ['button', '#preview-button-small button', 14, 16],
  ['badge', '#preview-badge-tones span:has(> svg)', 12, 14],
  ['notice', '#preview-notice-warning [role="status"]', 14, 16],
  ['panel title', '#preview-panel-default h2', 16, 20],
] as const;
for (const [name, selector, text, icon] of PAIRS)
  test(`[B10] in a ${name}, a ${icon}px icon sits beside ${text}px text, centered on its first line`, async ({ page }) => {
    await open(page);
    const found = await page.locator(selector).first().evaluate((el) => {
      const scope = el.tagName === 'H2' ? el.closest('section')! : el;
      const svg = scope.querySelector('svg')!.getBoundingClientRect();
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      const node = walker.nextNode()!;
      const range = document.createRange();
      range.selectNodeContents(node);
      const line = range.getClientRects()[0]!;
      return { text: parseFloat(getComputedStyle(node.parentElement!).fontSize), icon: svg.height, off: Math.abs(svg.y + svg.height / 2 - (line.y + line.height / 2)) };
    });
    expect([found.text, found.icon]).toEqual([text, icon]);
    expect(found.off).toBeLessThanOrEqual(1);
  });

test('[B11] an icon button gives its icon half of its size', async ({ page }) => {
  await open(page);
  const button = page.locator('#preview-iconbutton-default button');
  expect([(await button.boundingBox())?.height, (await button.locator('svg').boundingBox())?.height]).toEqual([40, 20]);
});

test('[B12] the page is near-black by default, even on a device set to light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  // Painted pixels, so this holds however the color is written.
  const rgb = await page.evaluate(() => {
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  });
  expect(Math.max(...rgb)).toBeLessThanOrEqual(10);
});
