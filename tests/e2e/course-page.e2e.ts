import { expect, test, type Page } from '@playwright/test';
import { api, contract, violations } from './api';

const fact = (page: Page, label: string) => page.getByRole('main').locator('dl > div').filter({ has: page.getByRole('term').filter({ hasText: new RegExp(`^${label}$`) }) }).getByRole('definition');
const base = JSON.parse(contract('course-CCPROG2'));
const changed = { ...base, code: 'CHANGED', allUnits: [{ units: 2, unitType: 'academic', batchIds: ['125'], checklistCount: 1 }, { units: 3, unitType: 'academic', batchIds: ['121', '122'], checklistCount: 2 }], variants: base.variants.map((v: object) => ({ ...v, sharesUnitsWith: ['CAMFILM'] })) };

test('[B1] the header tells its units, when it is taken, in how many programs and for which IDs', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2');
  await expect(fact(page, 'Units')).toHaveText('3');
  await expect(fact(page, 'Taken')).toHaveText('Year 1, Term 2');
  await expect(fact(page, 'Programs')).toHaveText(['6', 'in Computer Studies (CCS)']);
  await expect(fact(page, 'On checklists')).toHaveText('ID 119 to 125');
  await page.goto('/course?code=FDNACCT');
  await expect(fact(page, 'Programs')).toHaveText(['160', /^in \d colleges$/]);
});
test('[B2] a course has the icon of its college, and a shared one the graduation cap, here and in the list', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2');
  await expect(page.getByRole('main').locator('svg.lucide-monitor').first()).toBeVisible();
  await page.goto('/course?code=FDNACCT');
  await expect(page.getByRole('main').locator('svg.lucide-graduation-cap')).toBeVisible();
  await page.goto('/courses?q=CCPROG2');
  await expect(page.getByRole('list', { name: 'Courses' }).getByRole('link').locator('svg.lucide-monitor')).toBeVisible();
});
test('[B3] programs are under their college, each with its icon, its term and its IDs', async ({ page }) => {
  await api(page);
  await page.goto('/course?code=CCPROG2');
  const college = page.getByRole('region', { name: /^Computer Studies \(CCS\)/ });
  await expect(college.getByRole('link')).toHaveCount(4);
  const program = college.getByRole('link', { name: /^BSCS-ST/ });
  await expect(program).toContainText('Year 1, Term 2, ID 119–125');
  await expect(program.locator('svg.lucide-code')).toBeVisible();
});
test('[B4] units that changed and either/or courses are mentioned, and only when there are any', async ({ page }) => {
  await api(page, { '/v1/courses/CHANGED': () => ({ body: JSON.stringify(changed) }) });
  await page.goto('/course?code=CHANGED');
  await expect(fact(page, 'Units')).toHaveText(['3', '3 on ID 121–122']);
  await expect(page.getByText('Take this or CAMFILM. Their units count once.')).toBeVisible();
  await page.goto('/course?code=CCPROG2');
  await expect(fact(page, 'Units')).toHaveCount(1);
  await expect(page.getByText(/count once/)).toHaveCount(0);
});
test('[B5] on a wide screen the course stands between what comes before and after, and below it on a phone', async ({ page }) => {
  await api(page);
  const at = async (name: string) => (await page.getByRole('region', { name }).boundingBox()) ?? { x: 0, y: 0 };
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/course?code=CCPROG2');
  await page.getByRole('region', { name: 'After this course' }).waitFor();
  const [before, after] = [await at('Before this course'), await at('After this course')];
  expect([after.x > before.x + 300, Math.abs(after.y - before.y) < 2]).toEqual([true, true]);
  await page.setViewportSize({ width: 375, height: 812 });
  const [above, below] = [await at('Before this course'), await at('After this course')];
  expect([below.y > above.y, below.x]).toEqual([true, above.x]);
});
for (const [name, viewport] of [['small phone', { width: 320, height: 700 }], ['tablet', { width: 768, height: 1000 }], ['desktop', { width: 1280, height: 800 }]] as const)
  test(`[B6] simple, changed and widely shared courses fit a ${name} without accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page, { '/v1/courses/CHANGED': () => ({ body: JSON.stringify(changed) }) });
    for (const code of ['CCPROG2', 'CHANGED', 'FDNACCT']) {
      await page.goto(`/course?code=${code}`);
      await page.getByRole('region', { name: 'Programs' }).waitFor();
      expect([code, await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([code, 0, []]);
    }
  });
