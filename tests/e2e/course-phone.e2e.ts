import { expect, test } from '@playwright/test';
import { api } from './api';

test('[R1] on a phone, where the chart has no arrows, a course that only has to be taken says so', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await api(page);
  await page.goto('/course?code=CCPROG2');
  const items = page.getByRole('region', { name: 'After this course' }).getByRole('listitem');
  await expect(items.filter({ hasText: 'CCDSALG' }).getByText('Passing is not needed')).toBeVisible();
  await expect(items.filter({ hasText: 'CCINFOM' }).getByText('Passing is not needed')).toHaveCount(0);
});
