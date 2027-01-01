import { expect, test, type Browser, type Page } from '@playwright/test';
import { api, contract, course, violations } from './api';

// The server is real and its database is new for every run. Each test uses its own program and people.
const REVIEWER = 'reviewer@test.local';
const PDF = { name: 'checklist.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\n1 0 obj\n') };
const unique = (name: string) => `${name}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const arrows = (page: Page) => page.locator('[data-arrow]');

async function visitor(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await api(page);
  return page;
}
async function signIn(page: Page, email: string) {
  await page.getByLabel('Test email').fill(email);
  await page.getByRole('button', { name: 'Sign in for testing' }).click();
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
}
/** Makes a new flowchart with one course, as a student would. */
async function startNew(page: Page, program: string) {
  await page.goto('/submit');
  await page.getByLabel('Program code').fill(program);
  await page.getByLabel('ID number').fill('125');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByLabel('Program name').fill('Bachelor of New Things');
  await page.getByLabel('College').selectOption({ label: 'Computer Studies (CCS)' });
  await add(page, 'FIRST1', 'First course');
}
async function add(page: Page, code: string, title: string) {
  await page.getByRole('toolbar').getByRole('button', { name: 'Add a course' }).click();
  await page.getByLabel('Course code').fill(code);
  await page.getByLabel('Course code').press('Enter');
  await page.getByLabel('Title').fill(title);
  await expect(course(page, code)).toBeVisible();
}
async function send(page: Page, email: string) {
  await page.getByRole('toolbar').getByRole('button', { name: 'Submit' }).click();
  await signIn(page, email);
  await page.getByLabel('Choose the source file').setInputFiles(PDF);
  await page.getByRole('button', { name: 'Send for review' }).click();
  await expect(page.getByRole('heading', { name: 'Sent for review' })).toBeVisible();
}
async function openReview(page: Page, program: string) {
  await page.goto('/review');
  await signIn(page, REVIEWER);
  await page.getByRole('link', { name: `Review ${program}, ID 125` }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${program}, ID 125`);
}

test('[B1] a correction starts from the flowchart we have, and a new program starts empty', async ({ page }) => {
  await api(page);
  await page.goto('/flowchart?program=BSCS-ST&id=123');
  await page.getByRole('link', { name: 'Suggest a correction' }).click();
  await expect(page.getByRole('region', { name: 'Flowchart' }).getByRole('button', { name: /units?/ })).toHaveCount(73);
  await page.goto('/submit/edit?program=BSNEW&id=125');
  await expect(page.getByRole('heading', { name: 'No courses yet' })).toBeVisible();
});

test('[B2] courses can be added, edited, moved and removed, together with their arrows', async ({ page }) => {
  await api(page);
  await page.goto('/submit/edit?program=BSCS-ST&id=123');
  await course(page, 'CCPROG1').waitFor();
  const before = await arrows(page).count();
  await add(page, 'NEWPROG', 'A new course');
  await page.getByLabel('Units', { exact: true }).fill('1.5');
  await page.getByLabel('Units', { exact: true }).press('Enter');
  await page.getByLabel('Kind of units').selectOption({ label: 'Non-academic' });
  await page.getByLabel('Term', { exact: true }).selectOption({ label: 'Year 1, Term 3' });
  await expect(page.getByRole('button', { name: 'NEWPROG, A new course, 1.5 non-academic units' })).toBeVisible();
  await expect(page.locator('[data-id="term-1-3"]')).toContainText('17(4.5) units');
  await course(page, 'CCPROG1').click();
  await page.getByRole('button', { name: 'Remove this course' }).click();
  await expect(course(page, 'CCPROG1')).toHaveCount(0);
  expect(await arrows(page).count()).toBeLessThan(before);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(arrows(page)).toHaveCount(before);
});

test('[B3] a prerequisite can be drawn as an arrow, or chosen from a list with the keyboard', async ({ page }) => {
  await api(page);
  await page.goto('/submit/edit?program=BSCS-ST&id=123');
  await course(page, 'LCC..01').waitFor();
  const before = await arrows(page).count();
  const [a, b] = [await course(page, 'LCC..02').boundingBox(), await course(page, 'LCC..03').boundingBox()];
  if (!a || !b) throw new Error('not on screen');
  await page.mouse.move(a.x + a.width, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(arrows(page)).toHaveCount(before + 1);
  await course(page, 'LCC..03').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Remove LCC..02' })).toBeVisible();
  await page.getByLabel('Course to add').selectOption('LCC..01');
  await expect(arrows(page)).toHaveCount(before + 2);
  await page.getByRole('button', { name: 'Remove LCC..02' }).click();
  await expect(arrows(page)).toHaveCount(before + 1);
});

test('[B4] problems are named, lead to their course, and block submitting', async ({ page }) => {
  await api(page);
  await startNew(page, unique('BSBAD'));
  await page.getByLabel('Title').fill('');
  await page.keyboard.press('Escape');
  await expect(page.getByText('FIRST1 has no title.')).toBeVisible();
  await page.getByRole('toolbar').getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('1 problem to fix first')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send for review' })).toHaveCount(0);
});

test('[B5] a draft stays on the device without signing in', async ({ page }) => {
  await api(page);
  const program = unique('BSDRAFT');
  await startNew(page, program);
  await page.reload();
  await expect(course(page, 'FIRST1')).toBeVisible();
  await page.goto('/submit');
  await page.getByRole('link', { name: `Continue ${program}, ID 125` }).click();
  await expect(course(page, 'FIRST1')).toBeVisible();
});

test('[B6] a flowchart goes from a student through a reviewer to everyone, and can be taken down', async ({ page, browser }) => {
  await api(page);
  const program = unique('BSFLOW');
  const email = `${program.toLowerCase()}@test.local`;
  await startNew(page, program);
  await send(page, email);
  await page.goto('/submit');
  await expect(page.getByRole('listitem').filter({ hasText: program })).toContainText('Waiting for review');

  const reviewer = await visitor(browser);
  await openReview(reviewer, program);
  await expect(reviewer.getByText(email)).toBeVisible();
  await expect(reviewer.getByRole('region', { name: 'Added' })).toContainText('FIRST1');
  await expect(reviewer.getByTitle('checklist.pdf')).toBeVisible();
  await reviewer.getByRole('button', { name: 'Approve' }).click();
  await expect(reviewer.getByText('Approved', { exact: true })).toBeVisible();

  const anyone = await visitor(browser);
  await anyone.goto('/');
  await anyone.getByLabel('Find a program').fill(program);
  await anyone.getByRole('link', { name: new RegExp(`^${program}`) }).click();
  await expect(course(anyone, 'FIRST1')).toBeVisible();
  await expect(anyone.getByText('Submitted by a student, reviewed')).toBeVisible();
  await expect(anyone.getByText(email)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: program })).toContainText('Approved');

  await reviewer.getByRole('button', { name: 'Take it down' }).click();
  await reviewer.getByRole('dialog').getByRole('button', { name: 'Take it down' }).click();
  await expect(reviewer.getByText('Taken down', { exact: true })).toBeVisible();
  await anyone.reload();
  await expect(anyone.getByRole('heading', { name: 'No such flowchart' })).toBeVisible();
});

test('[B7] when sending fails, everything is still there, and a double click sends one', async ({ page }) => {
  await api(page);
  const program = unique('BSFAIL');
  await startNew(page, program);
  await page.getByRole('toolbar').getByRole('button', { name: 'Submit' }).click();
  await signIn(page, `${program.toLowerCase()}@test.local`);
  await page.getByLabel('Choose the source file').setInputFiles(PDF);
  await page.getByLabel('Note for the reviewer').fill('From the college website');
  let sent = 0;
  await page.route('**/api/submissions', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    sent++;
    return sent === 1 ? route.abort() : route.fallback();
  });
  await page.getByRole('button', { name: 'Send for review' }).click();
  await expect(page.getByRole('alert')).toContainText('The flowchart was not sent');
  await expect(page.getByText('checklist.pdf')).toBeVisible();
  await expect(page.getByLabel('Note for the reviewer')).toHaveValue('From the college website');
  await page.getByRole('button', { name: 'Send for review' }).dblclick();
  await expect(page.getByRole('heading', { name: 'Sent for review' })).toBeVisible();
  expect(sent).toBe(2);
});

test('[B8] declining asks for a reason, and the student reads it', async ({ page, browser }) => {
  await api(page);
  const program = unique('BSNO');
  await startNew(page, program);
  await send(page, `${program.toLowerCase()}@test.local`);
  const reviewer = await visitor(browser);
  await openReview(reviewer, program);
  await reviewer.getByRole('button', { name: 'Decline' }).click();
  const dialog = reviewer.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Decline' })).toBeDisabled();
  await dialog.getByLabel('Reason').fill('The PDF is for ID 124');
  await dialog.getByRole('button', { name: 'Decline' }).click();
  await expect(reviewer.getByText('Declined', { exact: true })).toBeVisible();
  await page.goto('/submit');
  await expect(page.getByRole('listitem').filter({ hasText: program })).toContainText('The PDF is for ID 124');
});

test('[B9] a student can withdraw a waiting flowchart', async ({ page }) => {
  await api(page);
  const program = unique('BSBACK');
  await startNew(page, program);
  await send(page, `${program.toLowerCase()}@test.local`);
  await page.goto('/submit');
  await page.getByRole('button', { name: `Withdraw ${program}, ID 125` }).click();
  await expect(page.getByRole('listitem').filter({ hasText: program })).toContainText('Withdrawn');
});

test('[B10] the review queue is closed to people who are not reviewers', async ({ page }) => {
  await api(page);
  await page.goto('/review');
  await expect(page.getByLabel('Test email')).toBeVisible();
  await signIn(page, 'curious@test.local');
  await expect(page.getByRole('heading', { name: 'Only for reviewers' })).toBeVisible();
});

test('[B11] the reviewer sees what a correction changes, and is warned when the flowchart changed since', async ({ page, browser }) => {
  await api(page);
  await page.goto('/submit/edit?program=BSCS-ST&id=123');
  await course(page, 'CCPROG2').click();
  const title = unique('Better title');
  await page.getByLabel('Title').fill(title);
  await send(page, `${title.toLowerCase().replaceAll(' ', '-')}@test.local`);

  const reviewer = await visitor(browser);
  await reviewer.goto('/review');
  await signIn(reviewer, REVIEWER);
  await reviewer.getByRole('link', { name: 'Review BSCS-ST, ID 123' }).first().click();
  await expect(reviewer.getByRole('region', { name: 'Changed' })).toContainText(`Title: Programming with Structured Data Types → ${title}`);
  await expect(reviewer.getByText('The flowchart changed since this was made')).toHaveCount(0);

  const now = JSON.parse(contract('checklist-BSCS-ST-123'));
  now.courses[0].units = 4;
  await reviewer.unrouteAll();
  await api(reviewer, { '/v1/checklists/BSCS-ST/123': () => ({ body: JSON.stringify(now) }) });
  await reviewer.reload();
  await expect(reviewer.getByText('The flowchart changed since this was made')).toBeVisible();
});

test('[B12] signing in with Google asks only for name and email, and comes back to the draft', async ({ page }) => {
  await api(page);
  let asked = new URL('http://none');
  await page.route('https://accounts.google.com/**', (route) => {
    asked = new URL(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: '<h1>Google</h1>' });
  });
  await startNew(page, unique('BSGOOG'));
  await page.getByRole('toolbar').getByRole('button', { name: 'Submit' }).click();
  await page.getByRole('button', { name: 'Continue with Google' }).click();
  await expect(page.getByRole('heading', { name: 'Google' })).toBeVisible();
  expect(asked.searchParams.get('redirect_uri')).toMatch(/^http:\/\/localhost:\d+\/api\/auth\/callback\/google$/);
  expect(asked.searchParams.get('scope')?.split(' ').sort()).toEqual(['email', 'openid', 'profile']);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Submit BSGOOG');
});

test('[I1] when our server is down, flowcharts and personal versions still open', async ({ page }) => {
  await api(page);
  await page.route('**/api/**', (route) => (route.request().url().includes('api.animo.li') ? route.fallback() : route.abort()));
  await page.goto('/flowchart?program=BSCS-ST&id=123');
  await expect(course(page, 'CCPROG1')).toBeVisible();
  await page.goto('/mine/edit?program=BSCS-ST&id=123');
  await expect(course(page, 'CCPROG1')).toBeVisible();
  await page.goto('/');
  await page.getByLabel('Find a program').fill('bscs-st');
  await expect(page.getByRole('link', { name: /^BSCS-ST / })).toBeVisible();
});

for (const [name, viewport] of [['phone', { width: 375, height: 812 }], ['desktop', { width: 1280, height: 900 }]] as const)
  test(`[B13] every page of submitting and reviewing fits a ${name} and has no accessibility violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await api(page);
    const clean = async () => {
      await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => null))).then(() => null));
      expect([await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), await violations(page)]).toEqual([0, []]);
    };
    const program = unique('BSFIT');
    await startNew(page, program);
    await clean();
    await page.getByRole('toolbar').getByRole('button', { name: 'Submit' }).click();
    await signIn(page, REVIEWER);
    await clean();
    await page.getByLabel('Choose the source file').setInputFiles(PDF);
    await page.getByRole('button', { name: 'Send for review' }).click();
    await page.getByRole('heading', { name: 'Sent for review' }).waitFor();
    await clean();
    await page.goto('/submit');
    await page.getByRole('listitem').filter({ hasText: program }).waitFor();
    await clean();
    await page.goto('/review');
    await page.getByRole('link', { name: `Review ${program}, ID 125` }).click();
    await page.getByRole('button', { name: 'Approve' }).waitFor();
    await clean();
  });

test('[R1] on a slow connection, what someone types before the page is ready counts', async ({ page }) => {
  await api(page);
  // No script arrives until both fields are filled in.
  const { promise: typed, resolve: done } = Promise.withResolvers<void>();
  await page.route('**/*.js', (route) => typed.then(() => route.continue()));
  await page.goto('/submit', { waitUntil: 'commit' });
  await page.getByLabel('Program code').fill('BSEARLY');
  await page.getByLabel('ID number').fill('125');
  done();
  await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled();
  await expect(page.getByLabel('Program code')).toHaveValue('BSEARLY');
});
