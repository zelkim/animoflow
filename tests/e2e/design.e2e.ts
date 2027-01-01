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
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Use dark theme' })).toBeVisible();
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

test('[B9] every text on the page is set in Geist', async ({ page }) => {
  await open(page);
  const fonts = await page.evaluate(() => [...new Set([...document.querySelectorAll('body *')].map((el) => getComputedStyle(el).fontFamily.split(',')[0]))]);
  expect(fonts).toEqual(['"Geist Variable"']);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')));
  expect([...new Set(loaded)]).toEqual(['Geist Variable']);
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

test('[B11] an icon button has animo.li\'s size: a 16px icon in 36px', async ({ page }) => {
  await open(page);
  const button = page.locator('#preview-iconbutton-default button');
  expect([(await button.boundingBox())?.height, (await button.locator('svg').boundingBox())?.height]).toEqual([36, 16]);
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

test('[B13] in high-contrast mode, where fills disappear, controls and panels get an edge', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page);
  const edge = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).borderTopWidth);
  for (const selector of ['#preview-button-small button', '#preview-input-filled input', '#preview-select-chosen select', '#preview-panel-default section', '#preview-coursebox-selectable button'])
    expect([selector, await edge(selector)]).toEqual([selector, '1px']);
});

test('[B14] on a touch screen, every control is at least 44 pixels tall', async ({ browser }) => {
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await open(page);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('button, input, select, nav a')]
      .filter((el) => !el.closest('[id^="preview-coursebox"]')) // sized by the canvas, which zooms
      .map((el) => `${el.getAttribute('aria-label') ?? el.textContent} ${Math.round(el.getBoundingClientRect().height)}px`)
      .filter((text) => Number(/(\d+)px$/.exec(text)?.[1]) < 44),
  );
  expect(small).toEqual([]);
  await context.close();
});

test('[I1] nothing overflows at 320 pixels wide or with text at 200%', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page);
  expect(await tooWide(page)).toEqual([]);
  await page.setViewportSize(DESKTOP);
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  expect(await tooWide(page)).toEqual([]);
});

for (const theme of ['light', 'dark'] as const)
  test(`[B15] in the ${theme} theme, each surface stands out from the one behind it`, async ({ page }) => {
    await choose(page, theme);
    await open(page);
    const steps = await page.evaluate(() => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const probe = document.body.appendChild(document.createElement('i'));
      const luminance = (name: string) => {
        probe.style.color = `var(--color-${name})`;
        ctx.fillStyle = getComputedStyle(probe).color;
        ctx.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
      };
      const ladder = ['base', 'panel', 'raised', 'control', 'control-strong'].map(luminance);
      return ladder.slice(1).map((l, i) => Math.max(l, ladder[i]!) / Math.min(l, ladder[i]!));
    });
    expect(steps.filter((s) => s < 1.12)).toEqual([]);
  });

test('[B16] the longest real course codes are fully visible in their box', async ({ page }) => {
  await open(page);
  for (const code of ['NSTPCW2/LT2/RO2', 'THESIS WRITING 1']) {
    const text = page.locator('#preview-coursebox-long-codes').getByText(code, { exact: true });
    expect(await text.evaluate((el) => [el.scrollWidth <= el.clientWidth, el.scrollHeight <= el.clientHeight])).toEqual([true, true]);
  }
});

test('[B17] copying an error ID does not move the page', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  const box = page.locator('#preview-errorstate-our-fault');
  const before = (await box.boundingBox())?.height;
  await box.getByRole('button', { name: 'Copy error ID af-7Q2' }).click();
  await expect(box.getByText('Copied')).toBeVisible();
  expect((await box.boundingBox())?.height).toBe(before);
});

const WEIGHTS = [
  ['page title', 'main h1', '700'],
  ['section title', '#preview-panel-default h2', '600'],
  ['course code', '#preview-coursebox-plain [title] span span', '600'],
  ['button', '#preview-button-small button', '500'],
  ['field label', '#preview-field-hint label', '500'],
  ['body text', '#preview-panel-default p', '400'],
] as const;
for (const [role, selector, weight] of WEIGHTS)
  test(`[B18] a ${role} has weight ${weight}`, async ({ page }) => {
    await open(page);
    expect(await page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontWeight)).toBe(weight);
  });

test('[B19] each weight is really drawn differently, not faked by the browser', async ({ page }) => {
  await open(page);
  const widths = await page.evaluate(async () => {
    await document.fonts.ready;
    const ctx = document.createElement('canvas').getContext('2d')!;
    return [300, 400, 500, 600, 700, 800].map((w) => {
      ctx.font = `${w} 100px "Geist Variable"`;
      return Math.round(ctx.measureText('Flowchart').width);
    });
  });
  expect(widths).toEqual([...new Set(widths)].sort((a, b) => a - b));
});

test('[B20] the accent, text and error colors are exactly animo.li\'s', async ({ page }) => {
  await open(page);
  // From src/app/globals.css in zelkim/animo.li: --primary, --primary-foreground, --foreground, --muted-foreground, --destructive
  const same = await page.evaluate(() => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const probe = document.body.appendChild(document.createElement('i'));
    const pixel = (color: string) => {
      probe.style.color = color;
      ctx.fillStyle = getComputedStyle(probe).color;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data.join();
    };
    const pairs = { 'accent-fill': 'oklch(0.696 0.17 162.48)', 'on-accent': 'oklch(0.13 0.02 160)', ink: 'oklch(0.985 0 0)', muted: 'oklch(0.65 0.01 260)', danger: 'oklch(0.704 0.191 22.216)' };
    return Object.entries(pairs).filter(([ours, theirs]) => pixel(`var(--color-${ours})`) !== pixel(theirs)).map(([name]) => name);
  });
  expect(same).toEqual([]);
});
