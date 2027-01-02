import { expect, test } from '@playwright/test';
import { api } from './api';

test('[R1] in the list, a course name has most of the width on a phone, and stands beside the box on a desktop', async ({ page }) => {
  await api(page);
  const places = async () => {
    const row = page.getByRole('list', { name: 'Courses' }).getByRole('link', { name: /^CCPROG2/ });
    const [all, box, name] = [await row.boundingBox(), await row.locator('[title^="CCPROG2"]').boundingBox(), await row.getByText('Programming with Structured Data Types').boundingBox()];
    if (!all || !box || !name) throw new Error('not on screen');
    return { below: name.y >= box.y + box.height, room: (all.x + all.width - name.x) / all.width };
  };
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/courses?q=CCPROG2');
  await page.getByRole('link', { name: /^CCPROG2/ }).waitFor();
  const phone = await places();
  expect([phone.below, phone.room > 0.75]).toEqual([true, true]);
  await page.setViewportSize({ width: 1280, height: 800 });
  expect((await places()).below).toBe(false);
});
