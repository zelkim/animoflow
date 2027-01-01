import { expect, test, type Page } from '@playwright/test';
import { api, choose, course, openChart, violations } from './api';

const tab = (page: Page, name: string) => page.getByRole('tab', { name });
const term = (page: Page, name: string) => page.getByRole('table', { name });
const row = (page: Page, code: string) => page.getByRole('row').filter({ has: page.getByRole('button', { name: code, exact: true }) });

test('[B1] the tabs switch between flowchart and checklist, and a reload keeps the choice', async ({ page }) => {
  await api(page);
  await openChart(page);
  await tab(page, 'Checklist').click();
  await expect(term(page, 'Year 1, Term 1')).toContainText('Logic Formulation and Introductory Programming');
  await expect(course(page, 'CCPROG1')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Zoom in' })).toHaveCount(0);
  await page.reload();
  await expect(term(page, 'Year 1, Term 1')).toBeVisible();
  await tab(page, 'Flowchart').click();
  await expect(course(page, 'CCPROG1')).toBeVisible();
  await expect(page).toHaveURL(/flowchart\?program=BSCS-ST&id=123$/);
});

test('[B2] the checklist has every term with its printed subtotal, and the total of the program', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSCS-ST&id=123&view=checklist');
  await expect(page.getByRole('table')).toHaveCount(12);
  await expect(term(page, 'Year 1, Term 2').getByRole('row', { name: /^Total/ })).toHaveText('Total17(3)');
  await expect(row(page, 'CCDSALG')).toContainText('s: CCPROG2, CCDSTRU');
  await expect(page.getByText('173(9) units in total')).toBeVisible();
});

test('[B3] picking a row opens the details that picking its box opens', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSCS-ST&id=123&view=checklist');
  await row(page, 'CCPROG2').getByRole('button').click();
  await expect(page.getByRole('heading', { name: 'CCPROG2' })).toBeVisible();
  await expect(page.getByText('Opens up')).toBeVisible();
  await tab(page, 'Flowchart').click();
  await expect(course(page, 'CCPROG2')).toHaveAttribute('aria-pressed', 'true');
});

test('[B4] in a personal version, a moved and a colored course show in the checklist, and the view survives the first save', async ({ page }) => {
  await api(page);
  await page.goto('/mine/edit?program=BSCS-ST&id=123&view=checklist');
  await row(page, 'CCPROG2').getByRole('button', { name: 'CCPROG2', exact: true }).click();
  await page.getByRole('radio', { name: 'Blue' }).check({ force: true });
  await choose(page, 'Term', 'Year 1, Term 3');
  await expect(term(page, 'Year 1, Term 3')).toContainText('CCPROG2');
  await expect(term(page, 'Year 1, Term 2')).not.toContainText('CCPROG2');
  await page.reload();
  await expect(term(page, 'Year 1, Term 3').getByRole('row', { name: /CCPROG2.*blue/ })).toBeVisible();
});

test('[B5] choosing another ID number keeps the checklist open', async ({ page }) => {
  await api(page, { '/v1/checklists/BSCS-ST/124': () => ({ body: JSON.stringify({ program: 'BSCS-ST', programName: 'x', batchId: '124', college: 'CCS', readMethod: 'x', termTotals: [], courses: [{ code: 'ONLY1', title: 'Only', units: 3, unitType: 'academic', sharesUnitsWith: [], terms: [{ year: 1, term: 1 }], pre: [], softPre: [], coreq: [], preNotes: '' }] }) }) });
  await page.goto('/flowchart?program=BSCS-ST&id=123&view=checklist');
  await term(page, 'Year 1, Term 1').waitFor();
  await choose(page, 'ID number', 'ID 124');
  await expect(term(page, 'Year 1, Term 1')).toContainText('ONLY1');
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B6] the checklist of a program with options fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/flowchart?program=BSA&id=123&view=checklist');
    await expect(term(page, 'No fixed term')).toContainText('GEETHIC');
    await row(page, 'FDNACCT').getByRole('button').click();
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
