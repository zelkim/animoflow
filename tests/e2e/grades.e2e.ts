import { expect, test, type Page } from '@playwright/test';
import { api, giveGrade, violations } from './api';

const open = async (page: Page) => {
  await api(page);
  await page.goto('/mine/edit?program=BSCS-ST&id=123&view=checklist');
  await page.getByRole('table').first().waitFor();
};
const grade = (page: Page, code: string) => page.getByRole('button', { name: new RegExp(`^Grade for ${code}, `) });
const give = (page: Page, code: string, value: string) => giveGrade(page, `Grade for ${code}`, value);

test('[B1] a grade is saved at once, adds up, can be undone, and is there after a reload', async ({ page }) => {
  await open(page);
  await expect(page.getByText('0 of 173 units passed')).toBeVisible();
  await give(page, 'CCPROG1', '4.0');
  await give(page, 'MTH101A', '2.0');
  await give(page, 'NSTP101', 'Passed');
  // (3 x 4.0 + 5 x 2.0) / 8
  await expect(page.getByText('8 of 173 units passed')).toBeVisible();
  await expect(page.getByText('GPA 2.750')).toBeVisible();
  await expect(page.getByRole('table', { name: 'Year 1, Term 1' }).getByRole('row', { name: /^Total/ })).toContainText('2.750');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('button', { name: 'Grade for NSTP101, none' })).toBeVisible();
  await page.reload();
  await expect(grade(page, 'CCPROG1')).toHaveText('4.0');
  await expect(page.getByText('not an official record')).toBeVisible();
});

test('[B2] a grade can also be given in the details of a course, on the flowchart', async ({ page }) => {
  await api(page);
  await page.goto('/mine/edit?program=BSCS-ST&id=123');
  await page.getByRole('button', { name: /^CCPROG1,/ }).click();
  await giveGrade(page, 'Grade', '3.5');
  await page.getByRole('tab', { name: 'Checklist' }).click();
  await expect(grade(page, 'CCPROG1')).toHaveText('3.5');
});

test('[B3] a share link has no grades until the switch is turned on', async ({ page, browser }) => {
  await open(page);
  await give(page, 'CCPROG1', '4.0');
  await page.getByRole('button', { name: 'Share' }).click();
  const link = page.getByLabel('Link', { exact: true });
  await expect(page.getByRole('switch', { name: 'Include my grades' })).not.toBeChecked();
  await expect(link).toHaveValue(/shared/);
  const without = await link.inputValue();
  await page.getByRole('switch', { name: 'Include my grades' }).click();
  await expect(link).not.toHaveValue(without);
  const withGrades = await link.inputValue();

  const other = await (await browser.newContext()).newPage();
  await api(other);
  for (const [address, shown] of [[without, 0], [withGrades, 1]] as const) {
    await other.goto('about:blank');
    await other.goto(address.replace('#', '?view=checklist#'));
    await other.getByRole('table').first().waitFor();
    await expect(other.getByRole('table', { name: 'Year 1, Term 1' }).getByRole('cell', { name: '4.0', exact: true })).toHaveCount(shown);
    await expect(other.getByRole('button', { name: /^Grade for/ })).toHaveCount(0);
  }
});

test('[B4] without grades there is no switch, and the public flowchart has no grades', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByRole('switch')).toHaveCount(0);
  await page.goto('/flowchart?program=BSCS-ST&id=123&view=checklist');
  await page.getByRole('table').first().waitFor();
  await expect(page.getByRole('columnheader', { name: 'Grade' })).toHaveCount(0);
  await expect(page.getByText('units passed')).toHaveCount(0);
});

test('[B5] the privacy page says where grades stay and when they leave', async ({ page }) => {
  await page.goto('/privacy');
  await expect(page.getByText(/Grades you enter stay in your browser/)).toBeVisible();
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B6] a checklist with grades fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    await give(page, 'CCPROG1', 'Taking now');
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
