import { expect, test } from '@playwright/test';
import { api } from './api';

test('[B1] the home page names every college the way animoAPI does', async ({ page }) => {
  await api(page);
  await page.goto('/');
  await expect(page.getByRole('button', { name: /programs$/ })).toHaveText([/^Education \(BAGCED\)/, /^Computer Studies \(CCS\)/, /^Liberal Arts \(CLA\)/, /^Economics \(CLTSOE\)/, /^Science \(COS\)/, /^Business \(RVRCOB\)/]);
});
test('[B2] when the names cannot be loaded, the codes are shown and a program still opens', async ({ page }) => {
  await api(page, { '/v1/colleges': () => 'abort' });
  await page.goto('/');
  await page.getByRole('button', { name: /^CCS 11 programs/ }).click();
  await expect(page.getByRole('link', { name: /^BSCS-ST/ })).toBeVisible();
});
test('[B3] the Submit form offers all eight colleges', async ({ page }) => {
  await api(page);
  await page.goto('/submit/edit?program=BSNEW&id=125');
  await page.getByRole('combobox', { name: 'College' }).click();
  await expect(page.getByRole('option')).toHaveText(['Education (BAGCED)', 'Computer Studies (CCS)', 'Liberal Arts (CLA)', 'Economics (CLTSOE)', 'Law (COL)', 'Science (COS)', 'Engineering (GCOE)', 'Business (RVRCOB)']);
});
