import { afterEach, expect, it, vi } from 'vitest';
import { course } from '../../tests/course';
import { decide, getMe, getMine, sendSubmission, ServerError, signInForTesting } from './submission';

const answer = (...answers: ([number, unknown] | null)[]) => {
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => {
    const next = answers.length > 1 ? answers.shift() : answers[0];
    if (!next) throw new TypeError('Failed to fetch');
    return new Response(typeof next[1] === 'string' ? next[1] : JSON.stringify(next[1]), { status: next[0] });
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
};
const failure = async (p: Promise<unknown>) => {
  const error = await p.then(() => null, (e: unknown) => e);
  return error instanceof ServerError ? [error.fault, error.status, error.message] : error;
};
const ME = { user: null, signIn: { google: true, test: false } };
afterEach(() => void vi.unstubAllGlobals());

it('[B1] passes on the reason our server gives', async () => {
  answer([409, { error: { message: 'You already have 5.' } }]);
  expect(await failure(getMine())).toEqual(['us', 409, 'You already have 5.']);
});
it('[B2] has its own words when there is no answer, no reason, or an answer it does not understand', async () => {
  answer(null);
  expect(await failure(getMe())).toEqual(['network', 0, 'Our server could not be reached. Check your connection and try again.']);
  answer([502, '<h1>Bad gateway</h1>']);
  expect(await failure(getMe())).toEqual(['us', 502, 'Our server could not answer. Try again in a minute.']);
  answer([200, { user: 5 }]);
  expect(await failure(getMe())).toEqual(['us', 200, 'Our server gave an answer this page does not understand. Reload the page.']);
});
it('[B3] sends the flowchart, its source and its id together', async () => {
  const fetch = answer([201, { ok: true }]);
  const document = { program: 'X1', programName: 'Test', college: 'CCS', batchId: '123', courses: [course('A', '1-1')] };
  const source = new File(['%PDF-'], 'a.pdf');
  await sendSubmission({ id: 'the-id', document, base: 'abc', note: 'hi', source });
  const [url, init] = fetch.mock.calls[0] ?? [];
  const form = init?.body as FormData;
  expect([url, init?.method, form.get('id'), form.get('base'), form.get('note'), JSON.parse(String(form.get('document'))), (form.get('source') as File).name]).toEqual(['/api/submissions', 'POST', 'the-id', 'abc', 'hi', document, 'a.pdf']);
});
it('[B4] a decision goes to its own submission as JSON', async () => {
  const fetch = answer([200, { ok: true }]);
  await decide('a/b', { approve: false, reason: 'no' });
  expect(fetch.mock.calls[0]).toEqual(['/api/submissions/a%2Fb/decision', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"approve":false,"reason":"no"}' }]);
});
it('[B5] the test sign-in makes an account the first time', async () => {
  const fetch = answer([401, {}], [200, {}]);
  await signInForTesting('ana@test.local');
  expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/auth/sign-in/email', '/api/auth/sign-up/email']);
});
it('[B6] says who is signed in', async () => {
  answer([200, ME]);
  expect(await getMe()).toEqual(ME);
});
