import { readFileSync } from 'node:fs';
import { expect, test, type Download, type Page } from '@playwright/test';
import { api, choose, giveGrade, openChart, violations } from './api';

const open = (page: Page) => page.getByRole('button', { name: 'Export', exact: true }).click();
const toggle = (page: Page, name: string) => page.getByRole('switch', { name, exact: true });
const pages = (page: Page) => page.getByRole('dialog').getByRole('img', { name: /^Page \d of \d$/ });
const picture = (page: Page, n = 0) => pages(page).nth(n).locator('canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());
const bytes = async (download: Download) => readFileSync(await download.path());
const saved = async (page: Page, button: string) => {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: button }).click();
  return download;
};
const mine = async (page: Page) => {
  await page.goto('/mine/edit?program=BSCS-ST&id=123&view=checklist');
  await giveGrade(page, 'Grade for CCPROG1', '4.0');
  await page.getByRole('row').getByRole('button', { name: 'CCPROG1', exact: true }).click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
};

test('[B1] a flowchart can be saved as a PDF of the pages in the preview', async ({ page }) => {
  await api(page);
  await openChart(page);
  await open(page);
  await expect(pages(page)).toHaveCount(2);
  await expect(toggle(page, 'Colors')).toHaveCount(0);
  await expect(toggle(page, 'Grades')).toHaveCount(0);
  const file = await saved(page, 'Save PDF');
  expect(file.suggestedFilename()).toBe('BSCS-ST-123.pdf');
  const pdf = (await bytes(file)).toString('latin1');
  expect([pdf.slice(0, 5), pdf.match(/\/Type \/Page\b/g)?.length]).toEqual(['%PDF-', 2]);
});

test('[B2] either half can be left out, but not both, and the paper can be changed', async ({ page }) => {
  await api(page);
  await openChart(page);
  await open(page);
  await expect(pages(page)).toHaveCount(2);
  await toggle(page, 'Checklist').click();
  await expect(pages(page)).toHaveCount(1);
  await expect(toggle(page, 'Flowchart')).toBeDisabled();
  await choose(page, 'Paper', 'A4');
  await expect.poll(() => pages(page).first().locator('canvas').evaluate((c: HTMLCanvasElement) => (c.width / c.height).toFixed(2))).toBe('1.42');
});

test('[B3] in a personal version colors start on and grades start off, and both change the preview', async ({ page }) => {
  await api(page);
  await mine(page);
  await open(page);
  await expect(pages(page)).toHaveCount(2);
  await expect(toggle(page, 'My colors')).toBeChecked();
  await expect(toggle(page, 'My grades')).not.toBeChecked();
  const plain = [await picture(page, 0), await picture(page, 1)];
  await toggle(page, 'My grades').click();
  await expect.poll(() => picture(page, 1)).not.toBe(plain[1]);
  expect(await picture(page, 0)).toBe(plain[0]);
  await toggle(page, 'My colors').click();
  await expect.poll(() => picture(page, 0)).not.toBe(plain[0]);
});

test('[B4] as PNG, every page is one sharp picture', async ({ page }) => {
  await api(page);
  await openChart(page);
  await open(page);
  await choose(page, 'File type', 'PNG');
  const files: Download[] = [];
  page.on('download', (d) => files.push(d));
  await page.getByRole('button', { name: 'Save 2 pictures' }).click();
  await expect.poll(() => files.length).toBe(2);
  expect(files.map((f) => f.suggestedFilename())).toEqual(['BSCS-ST-123-page-1.png', 'BSCS-ST-123-page-2.png']);
  const png = await bytes(files[0] as Download);
  expect([png.toString('latin1', 1, 4), png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual(['PNG', 3024, 1836]);
});

test('[B5] when the file cannot be made the dialog says so, keeps the choices, and can try again', async ({ page }) => {
  await api(page);
  await openChart(page);
  await open(page);
  await toggle(page, 'Checklist').click();
  await page.evaluate(() => {
    const real = URL.createObjectURL.bind(URL);
    let broken = true;
    URL.createObjectURL = (o) => {
      if (!broken) return real(o);
      broken = false;
      throw new Error('no room');
    };
  });
  await page.getByRole('button', { name: 'Save PDF' }).click();
  await expect(page.getByText('The file could not be made')).toBeVisible();
  await expect(toggle(page, 'Checklist')).not.toBeChecked();
  expect((await saved(page, 'Save PDF')).suggestedFilename()).toBe('BSCS-ST-123.pdf');
  await expect(page.getByText('The file could not be made')).toHaveCount(0);
});

test('[B6] a double click makes one file', async ({ page }) => {
  await api(page);
  await openChart(page);
  await open(page);
  await expect(pages(page)).toHaveCount(2);
  const names: string[] = [];
  page.on('download', (d) => names.push(d.suggestedFilename()));
  await page.getByRole('button', { name: 'Save PDF' }).dblclick();
  await expect.poll(() => names.length).toBe(1);
  await expect(page.getByRole('button', { name: 'Save PDF' })).not.toHaveAttribute('aria-busy');
  expect(names).toHaveLength(1);
});

test('[B7] when the preview cannot load, the dialog says so and brings it on a second try', async ({ page }) => {
  await api(page);
  await page.route('**/fonts/Geist-*.ttf', (route) => route.abort());
  await openChart(page);
  await open(page);
  await expect(page.getByText('The preview could not be loaded')).toBeVisible();
  await page.unroute('**/fonts/Geist-*.ttf');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(pages(page)).toHaveCount(2);
});

test('[B8] a shared version can be exported with its colors', async ({ page }) => {
  await api(page);
  await mine(page);
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByLabel('Link', { exact: true })).toHaveValue(/shared/);
  await page.goto(await page.getByLabel('Link', { exact: true }).inputValue());
  await open(page);
  await expect(pages(page)).toHaveCount(2);
  await expect(toggle(page, 'Colors')).toBeChecked();
  await expect(toggle(page, 'Grades')).toHaveCount(0);
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B9] the export dialog fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await mine(page);
    await open(page);
    await expect(pages(page)).toHaveCount(2);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)));
    const spill = await page.getByRole('dialog').evaluate((d) => d.scrollWidth - d.clientWidth);
    expect([spill, await violations(page)]).toEqual([0, []]);
    await expect(page.getByRole('button', { name: 'Save PDF' })).toBeVisible();
  });
