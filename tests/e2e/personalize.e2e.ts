import { expect, test, type Page } from '@playwright/test';
import { api, choose, contract, course, violations } from './api';

const edit = async (page: Page) => {
  await page.goto('/mine/edit?program=BSCS-ST&id=123');
  await course(page, 'CCPROG1').waitFor();
};
/** Drags a course so that its middle lands on the middle of another one's place, moved by some pixels. */
const drag = async (page: Page, from: string, to: string, by = { x: 0, y: 0 }) => {
  const [a, b] = [await course(page, from).boundingBox(), await course(page, to).boundingBox()];
  if (!a || !b) throw new Error('not on screen');
  await page.mouse.move(a.x + 20, a.y + 10);
  await page.mouse.down();
  await page.mouse.move(b.x + 20 + by.x, b.y + 10 + by.y, { steps: 8 });
  await page.mouse.up();
};
const column = (page: Page, term: string) => page.locator(`[data-id="term-${term}"]`);

test('[B1] a student makes a version from a flowchart, colors and notes a course, and finds it again later', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSCS-ST&id=123');
  await page.getByRole('button', { name: 'Make my own' }).click();
  await course(page, 'CCPROG2').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await page.getByLabel('Your note').fill('Retake with Ana');
  await expect(page.getByRole('button', { name: 'CCPROG2, Programming with Structured Data Types, 3 units, blue, note: Retake with Ana' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /^CCPROG2,.* blue, note: Retake with Ana/ })).toBeVisible();
  await page.getByRole('link', { name: 'My Flowcharts' }).click();
  await page.getByRole('link', { name: /^My BSCS-ST/ }).click();
  await expect(page.getByRole('button', { name: /^CCPROG2,.* blue/ })).toBeVisible();
});

test('[B2] looking without changing anything saves nothing', async ({ page }) => {
  await api(page);
  await edit(page);
  await page.goto('/mine');
  await expect(page.getByRole('heading', { name: 'No flowcharts yet' })).toBeVisible();
});

test('[B3] a course dragged to another term snaps there, takes its units along, and stays after a reload', async ({ page }) => {
  await api(page);
  await edit(page);
  await expect(column(page, '1-1')).toContainText('14 units');
  await drag(page, 'LCC..02', 'LCC..03', { x: 0, y: -60 });
  await expect(column(page, '1-1')).toContainText('11 units');
  await expect(column(page, '1-2')).toContainText('20(3) units');
  const [moved, neighbor] = [await course(page, 'LCC..02').boundingBox(), await course(page, 'LCC..03').boundingBox()];
  expect(Math.round(moved?.x ?? 0)).toBe(Math.round(neighbor?.x ?? 1));
  await page.reload();
  await expect(column(page, '1-2')).toContainText('20(3) units');
});

test('[B4] a course can be moved without dragging, and put back', async ({ page }) => {
  await api(page);
  await edit(page);
  await course(page, 'LCC..02').click();
  await choose(page, 'Term', 'Year 1, Term 3');
  await expect(column(page, '1-3')).toContainText('20(3) units');
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(column(page, '1-1')).toContainText('14 units');
  await expect(column(page, '1-3')).toContainText('17(3) units');
});

test('[B5] a course moved before its prerequisite is flagged, not refused', async ({ page }) => {
  await api(page);
  await edit(page);
  await course(page, 'CCPROG2').click();
  await choose(page, 'Term', 'Year 1, Term 1');
  await expect(page.getByText('You placed CCPROG1 in the same term.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('1 prerequisite is out of order')).toBeVisible();
});

test('[B6] undo takes changes back one by one, also from the keyboard', async ({ page }) => {
  await api(page);
  await edit(page);
  await course(page, 'CCPROG2').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await page.getByRole('radio', { name: 'Red' }).check({ force: true });
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('radio', { name: 'Blue' })).toBeChecked();
  await course(page, 'CCPROG2').focus();
  await page.keyboard.press('Control+z');
  await expect(page.getByRole('radio', { name: 'None' })).toBeChecked();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

test('[B7] a share link opens on another device, read only, and can be copied into a version of their own', async ({ page, browser }) => {
  await api(page);
  await edit(page);
  await course(page, 'CCPROG2').click();
  await page.getByLabel('Your note').fill('Take in summer');
  await page.getByRole('button', { name: 'Share' }).click();
  const link = await page.getByLabel('Link', { exact: true }).inputValue();
  expect(link).toContain('/mine/shared#');

  const other = await (await browser.newContext()).newPage();
  await api(other);
  const asked: string[] = [];
  other.on('request', (r) => asked.push(r.url()));
  await other.goto(link);
  await course(other, 'CCPROG2').click();
  await expect(other.getByText('Take in summer', { exact: true })).toBeVisible();
  await expect(other.getByLabel('Your note')).toHaveCount(0);
  // What was written stays out of every request.
  expect(asked.filter((url) => url.includes(link.split('#')[1] ?? 'missing'))).toEqual([]);
  await other.getByRole('button', { name: 'Save a copy' }).click();
  await expect(other).toHaveURL(/\/mine\/edit\?version=/);
  await expect(other.getByRole('button', { name: /^CCPROG2,.*Take in summer/ })).toBeVisible();
});

test('[B8] a version saved to a file can be opened from it', async ({ page, browser }, info) => {
  await api(page);
  await edit(page);
  await course(page, 'CCPROG2').click();
  await page.getByRole('radio', { name: 'Pink' }).check({ force: true });
  await page.getByRole('button', { name: 'Share' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save to a file' }).click();
  const path = info.outputPath('mine.json');
  await (await download).saveAs(path);

  const other = await (await browser.newContext()).newPage();
  await api(other);
  await other.goto('/mine');
  await other.getByRole('button', { name: 'Create', exact: true }).first().click();
  await other.getByLabel('Open a saved file').setInputFiles(path);
  await expect(other.getByRole('button', { name: /^CCPROG2,.* pink/ })).toBeVisible();
});

test('[B9] deleting asks first, and only then deletes', async ({ page }) => {
  await api(page);
  await edit(page);
  await course(page, 'CCPROG2').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Delete this flowchart' }).click();
  await page.getByRole('button', { name: 'Keep it' }).click();
  await expect(course(page, 'CCPROG2')).toHaveAccessibleName(/blue/);
  await page.getByRole('button', { name: 'Delete this flowchart' }).click();
  await page.getByRole('button', { name: 'Delete flowchart' }).click();
  await expect(page.getByRole('heading', { name: 'No flowcharts yet' })).toBeVisible();
});

test('[B10] a correction to the checklist reaches a saved version, and its changes stay', async ({ page }) => {
  let corrected = false;
  const checklist = JSON.parse(contract('checklist-BSCS-ST-123'));
  const fixed = structuredClone(checklist);
  fixed.courses.find((c: { code: string }) => c.code === 'CCICOMP').pre = ['MTH101A'];
  await api(page, { '/v1/checklists/BSCS-ST/123': () => ({ body: JSON.stringify(corrected ? fixed : checklist) }) });
  await edit(page);
  await course(page, 'CCICOMP').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  const before = await page.locator('[data-arrow]').count();
  corrected = true;
  await page.reload();
  await expect(page.getByRole('button', { name: /^CCICOMP,.* blue/ })).toBeVisible();
  await expect(page.locator('[data-arrow]')).toHaveCount(before + 1);
});

test('[B11] when the browser cannot store, the changes stay on screen with a lasting warning', async ({ page }) => {
  await api(page);
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await edit(page);
  await course(page, 'CCPROG2').click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await expect(page.getByRole('alert')).toContainText('This version could not be saved');
  await expect(page.getByRole('button', { name: /^CCPROG2,.* blue/ })).toBeVisible();
});

test('[B12] a damaged share link and a deleted version say so, and lead somewhere', async ({ page }) => {
  await api(page);
  await page.goto('/mine/shared#broken');
  await expect(page.getByRole('heading', { name: 'This link is damaged' })).toBeVisible();
  await page.goto('/mine/edit?version=gone');
  await expect(page.getByRole('heading', { name: 'No such version' })).toBeVisible();
  await page.getByRole('button', { name: 'See my flowcharts' }).click();
  await expect(page).toHaveURL(/\/mine$/);
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B13] the editor, the share dialog and the list fit a ${name} and have no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    const settled = () => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => null))).then(() => null));
    const clean = async () => expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
    await edit(page);
    await clean();
    await course(page, 'CCPROG2').click();
    for (const color of ['Red', 'Orange', 'Yellow', 'Lime', 'Teal', 'Blue', 'Violet', 'Pink']) {
      await page.getByRole('radio', { name: color }).check({ force: true });
      await expect(page.getByRole('radio', { name: color })).toBeChecked();
    }
    await clean();
    await page.getByRole('button', { name: 'Share' }).click();
    await page.getByRole('dialog').waitFor();
    await settled();
    await clean();
    await page.goto('/mine');
    await page.getByRole('link', { name: /^My BSCS-ST/ }).waitFor();
    await clean();
  });

test('[B14] on a touch screen, a swipe that starts on a course moves the view and not the course', async ({ browser }) => {
  const page = await (await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 1280, height: 900 } })).newPage();
  await api(page);
  await edit(page);
  const before = await course(page, 'CCPROG1').boundingBox();
  await drag(page, 'LCC..02', 'LCC..03', { x: 0, y: -60 });
  await expect(column(page, '1-1')).toContainText('14 units');
  expect((await course(page, 'CCPROG1').boundingBox())?.x).toBeGreaterThan((before?.x ?? 0) + 50);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});
