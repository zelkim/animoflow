import { expect, test, type Page } from '@playwright/test';
import { api, violations } from './api';

const course = { code: 'A1', title: 'First', units: 3, unitType: 'academic', sharesUnitsWith: [], terms: [{ year: 1, term: 1 }], pre: [], softPre: [], coreq: [], preNotes: '' };
const unique = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const origin = (page: Page) => page.evaluate(() => window.location.origin);

/** Signs in through the page's own cookies, without clicking through the form each time. */
async function signIn(page: Page, email: string) {
  await api(page);
  await page.goto('/privacy');
  const data = { email, password: 'only-works-on-localhost', name: email.split('@')[0] };
  const headers = { origin: await origin(page) };
  const known = await page.request.post('/api/auth/sign-in/email', { data, headers });
  if (!known.ok()) expect((await page.request.post('/api/auth/sign-up/email', { data, headers })).ok()).toBe(true);
}
async function send(page: Page, program: string) {
  const id = crypto.randomUUID();
  const document = { program, programName: 'Program to keep', college: 'CCS', batchId: '125', courses: [course] };
  const sent = await page.request.post('/api/submissions', { headers: { origin: await origin(page) }, multipart: { id, base: '', note: '', document: JSON.stringify(document), source: { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7') } } });
  expect(sent.status()).toBe(201);
  return id;
}

test('[B1] the privacy page opens without an account, from where people sign in', async ({ page }) => {
  await api(page);
  await page.goto('/submit');
  await page.getByRole('link', { name: 'What we keep about you' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
  await expect(page.getByRole('link', { name: 'hey@animo.li' })).toHaveAttribute('href', 'mailto:hey@animo.li');
  for (const part of ['What we keep', 'Who sees it', 'How long we keep it', 'Your rights']) await expect(page.getByRole('heading', { name: part })).toBeVisible();
});

test('[B2] deleting an account asks first, signs out everywhere, and keeps only the approved flowchart', async ({ page, browser }) => {
  const tag = unique();
  const email = `leaver-${tag.toLowerCase()}@test.local`;
  await signIn(page, email);
  const kept = await send(page, `KEEP-${tag}`);
  await send(page, `GONE-${tag}`);
  const [other, reviewer] = [await (await browser.newContext()).newPage(), await (await browser.newContext()).newPage()];
  await signIn(other, email);
  await signIn(reviewer, 'reviewer@test.local');
  await reviewer.request.post(`/api/submissions/${kept}/decision`, { data: { approve: true, reason: '' }, headers: { origin: await origin(reviewer) } });

  await page.goto('/submit');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByRole('button', { name: 'Keep my account' }).click();
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete for good' }).click();
  await expect(page.getByText('Your account is deleted')).toBeVisible();
  await expect(page.getByLabel('Test email')).toBeVisible();

  await other.goto('/submit');
  await expect(other.getByLabel('Test email')).toBeVisible();
  await page.goto(`/flowchart?program=KEEP-${tag}&id=125`);
  await expect(page.getByRole('button', { name: /^A1,/ })).toBeVisible();
  await reviewer.goto(`/review/one?id=${kept}`);
  await expect(reviewer.getByText('This person deleted their account')).toBeVisible();
  await expect(reviewer.getByText('The source file was erased')).toBeVisible();
  await expect(reviewer.getByText(email)).toHaveCount(0);
});

test('[B3] when deleting fails, the page says so and the person stays signed in', async ({ page }) => {
  const email = `stayer-${unique().toLowerCase()}@test.local`;
  await signIn(page, email);
  await page.route('**/api/account', (route) => route.abort());
  await page.goto('/submit');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete for good' }).click();
  await expect(page.getByText('Your account was not deleted')).toBeVisible();
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B4] the privacy page fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    await page.goto('/privacy');
    expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
  });
