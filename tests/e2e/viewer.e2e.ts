import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const contract = (name: string) => readFileSync(`tests/contracts/${name}.json`, 'utf8');
const json = (body: string, status = 200) => ({ status, body, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } });

/** Answers animoAPI calls with its own saved responses, so these tests need no network. */
async function api(page: Page, override: Record<string, () => { status?: number; body: string } | 'abort'> = {}) {
  await page.route('https://api.animo.li/**', async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const custom = override[path]?.();
    if (custom === 'abort') return route.abort();
    if (custom) return route.fulfill(json(custom.body, custom.status));
    if (path === '/v1/programs') return route.fulfill(json(contract('programs')));
    if (path === '/v1/checklists/BSCS-ST/123') return route.fulfill(json(contract('checklist-BSCS-ST-123')));
    if (path === '/v1/checklists/BSA/123') return route.fulfill(json(contract('checklist-BSA-123')));
    return route.fulfill(json(contract('not-found'), 404));
  });
}
const violations = async (page: Page) => {
  const { violations: found } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return found.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.failureSummary?.split('\n')[1]?.trim()}`));
};
const openChart = async (page: Page, program = 'BSCS-ST') => {
  await page.goto(`/flowchart?program=${program}&id=123`);
  await page.getByRole('button', { name: /^CCPROG1,|^FDNACCT,/ }).waitFor();
};
const course = (page: Page, code: string) => page.getByRole('button', { name: new RegExp(`^${code},`) });

test('[B1] from the home page, a student finds their program and opens its flowchart', async ({ page }) => {
  await api(page);
  await page.goto('/');
  await page.getByLabel('Your ID number').selectOption('123');
  await page.getByRole('searchbox', { name: 'Find a program' }).fill('bscs-st');
  await page.getByRole('link', { name: /BSCS-ST/ }).click();
  await expect(page).toHaveURL(/\/flowchart\?program=BSCS-ST&id=123$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BSCS-ST, ID 123');
  await expect(course(page, 'CCPROG1')).toBeVisible();
});

test('[B2] every scheduled course is on the canvas, with an arrow for every prerequisite', async ({ page }) => {
  await api(page);
  await openChart(page);
  await expect(page.getByRole('region', { name: 'Flowchart' }).getByRole('button', { name: /units?/ })).toHaveCount(73);
  await expect(page.locator('[data-arrow="hard"]')).toHaveCount(JSON.parse(contract('checklist-BSCS-ST-123')).courses.flatMap((c: { pre: string[] }) => c.pre).length);
  await expect(page.locator('[data-arrow="soft"]')).toHaveCount(2);
});

test('[B3] a program that only ever had a table gets a flowchart, with its choices listed beside it', async ({ page }) => {
  await api(page);
  await openChart(page, 'BSA');
  const options = page.getByRole('region', { name: 'Options' });
  await expect(options.getByText('GEETHIC')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Flowchart' }).getByRole('button', { name: /^GEETHIC,/ })).toHaveCount(0);
});

test('[B4] choosing a course shows its details, and its prerequisites can be followed', async ({ page }) => {
  await api(page);
  await openChart(page);
  await course(page, 'CCPROG2').click();
  const details = page.getByRole('region', { name: 'CCPROG2' });
  await expect(details).toContainText('Programming with Structured Data Types');
  await details.getByRole('button', { name: 'CCPROG1' }).click();
  await expect(page.getByRole('region', { name: 'CCPROG1' })).toContainText('Logic Formulation and Introductory Programming');
  await expect(course(page, 'CCPROG1')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Close details' }).click();
  await expect(page.getByLabel('ID number')).toBeVisible();
});

test('[B5] the keyboard can reach, choose and let go of a course', async ({ page }) => {
  await api(page);
  await openChart(page);
  await course(page, 'PRCCSCI').focus();
  const inside = async () => {
    const canvas = await page.getByRole('region', { name: 'Flowchart' }).boundingBox();
    const box = await course(page, 'PRCCSCI').boundingBox();
    return Boolean(box && canvas && box.x >= canvas.x && box.x + box.width <= canvas.x + canvas.width);
  };
  await expect.poll(inside).toBe(true);
  await page.keyboard.press('Enter');
  await expect(course(page, 'PRCCSCI')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(course(page, 'PRCCSCI')).toHaveAttribute('aria-pressed', 'false');
});

test('[B6] the canvas can be dragged, zoomed and fitted, but boxes cannot be moved', async ({ page }) => {
  await api(page);
  await openChart(page);
  const [a, b] = [course(page, 'CCPROG1'), course(page, 'CCPROG2')];
  const gap = async () => ((await b.boundingBox())?.x ?? 0) - ((await a.boundingBox())?.x ?? 0);
  const [before, start] = [await gap(), await a.boundingBox()];
  await page.mouse.move((start?.x ?? 0) + 20, (start?.y ?? 0) + 10);
  await page.mouse.down();
  await page.mouse.move((start?.x ?? 0) + 120, (start?.y ?? 0) + 60, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => Math.round(((await a.boundingBox())?.x ?? 0) - (start?.x ?? 0))).toBeGreaterThan(80);
  expect(Math.abs((await gap()) - before)).toBeLessThan(1);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(gap).toBeGreaterThan(before);
  await page.getByRole('button', { name: 'Fit to screen' }).click();
  await expect(course(page, 'PRCCSCI')).toBeInViewport({ ratio: 0.99 });
  await expect(a).toBeInViewport({ ratio: 0.99 });
});

test('[B7] a box on the canvas has exactly the size the layout counts on', async ({ page }) => {
  await api(page);
  await openChart(page);
  expect(await course(page, 'CCPROG1').evaluate((el) => [(el as HTMLElement).offsetWidth, (el as HTMLElement).offsetHeight])).toEqual([144, 36]);
});

test('[R1] the chart appears in its place and does not jump', async ({ page }) => {
  await api(page);
  await page.addInitScript(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const look = () => {
      const view = document.querySelector<HTMLElement>('.react-flow__viewport');
      if (view) seen.add(view.style.transform);
      requestAnimationFrame(look);
    };
    look();
  });
  await openChart(page);
  await page.getByRole('button', { name: 'Zoom in' }).hover(); // a few more frames
  await expect(page.getByText('Zoom in', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])).toEqual(['translate(0px, 0px) scale(0.8)']);
});

test('[B8] changing the ID number opens that flowchart', async ({ page }) => {
  await api(page, { '/v1/checklists/BSCS-ST/124': () => ({ body: contract('checklist-BSCS-ST-123').replace('"batchId": "123"', '"batchId": "124"') }) });
  await openChart(page);
  await page.getByLabel('ID number').selectOption('124');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BSCS-ST, ID 124');
  await expect(course(page, 'CCPROG1')).toBeVisible();
});

test('[B9] a flowchart that does not exist says what does, and leads back to the programs', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSCS-ST&id=99');
  await expect(page.getByText('No BSCS-ST checklist for ID 99. Available IDs: 119, 120, 121, 122, 123, 124, 125.')).toBeVisible();
  await page.getByRole('button', { name: 'Pick a program' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('[B10] when animoAPI is down, the page says so, and Try again brings the flowchart', async ({ page }) => {
  let down = true;
  await api(page, { '/v1/checklists/BSCS-ST/123': () => (down ? { status: 500, body: '{}' } : { body: contract('checklist-BSCS-ST-123') }) });
  await page.goto('/flowchart?program=BSCS-ST&id=123');
  await expect(page.getByRole('alert')).toContainText('The flowchart could not be loaded');
  down = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(course(page, 'CCPROG1')).toBeVisible();
});

test('[B11] a search that finds nothing repeats the search and can be cleared', async ({ page }) => {
  await api(page);
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Find a program' }).fill('BSXX');
  await expect(page.getByRole('heading', { name: 'No programs match “BSXX”' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).last().click();
  await expect(page.getByRole('link', { name: /BSCS-ST/ }).first()).toBeVisible();
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B12] the home page and a flowchart fit a ${name} and have no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.goto('/');
    await page.getByRole('link', { name: /BSCS-ST/ }).first().waitFor();
    expect([await wide(), await violations(page)]).toEqual([0, []]);
    await openChart(page);
    expect([await wide(), await violations(page)]).toEqual([0, []]);
    await course(page, 'CCPROG2').click();
    expect([await wide(), await violations(page)]).toEqual([0, []]);
  });
