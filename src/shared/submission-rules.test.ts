import { afterEach, expect, it, vi } from 'vitest';
import { course } from '../../tests/course';
import { deleteAccount, getMe, getMine, getQueue, getSubmission, parseDocument, signInForTesting, signOut, sourcePath, takeDown, withdraw } from './submission';

const good = { program: 'BS-TEST (Fast Track)', programName: 'Test Program', college: 'CCS', batchId: '123', courses: [course('A', '1-1')] };
const accepts = (change: object) => parseDocument({ ...good, ...change }) !== null;
const withCourse = (change: object) => accepts({ courses: [{ ...course('A', '1-1'), ...change }] });
const answer = (body: unknown, status = 200) => {
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
};
const refused = (p: Promise<unknown>) => p.then(() => 'accepted', (e: Error) => e.message);
const UNKNOWN = 'Our server gave an answer this page does not understand. Reload the page.';
afterEach(() => void vi.unstubAllGlobals());

it('[B1] accepts a flowchart at every limit', () => {
  expect([accepts({}), accepts({ program: 'X'.repeat(40) }), accepts({ programName: 'X'.repeat(200) }), withCourse({ code: 'X'.repeat(40), title: 'X'.repeat(200), units: 30, preNotes: 'X'.repeat(300) }), withCourse({ units: 0, terms: [{ year: 10, term: 3 }] }), withCourse({ units: null, terms: [] })]).toEqual([true, true, true, true, true, true]);
});
it.each([
  ['a program code with markup', { program: 'BSA<b>' }],
  ['a program code that starts with a sign', { program: '-BSA' }],
  ['a program code of 41 letters', { program: 'X'.repeat(41) }],
  ['a program name of two letters', { programName: 'AB' }],
  ['an unknown college', { college: 'XYZ' }],
  ['an ID number with something before it', { batchId: 'a123' }],
  ['an ID number with something after it', { batchId: '1234' }],
  ['no courses', { courses: [] }],
  ['401 courses', { courses: Array.from({ length: 401 }, (_, i) => course(`C${i}`, '1-1')) }],
])('[B2] refuses %s', (_what, change) => {
  expect(accepts(change)).toBe(false);
});
it.each([
  ['a blank code', { code: '  ' }],
  ['negative units', { units: -1 }],
  ['31 units', { units: 31 }],
  ['year 0', { terms: [{ year: 0, term: 1 }] }],
  ['year 11', { terms: [{ year: 11, term: 1 }] }],
  ['term 4', { terms: [{ year: 1, term: 4 }] }],
  ['three terms', { terms: [1, 2, 3].map((term) => ({ year: 1, term })) }],
  ['61 prerequisites', { pre: Array.from({ length: 61 }, (_, i) => `C${i}`) }],
  ['a note of 301 letters', { preNotes: 'X'.repeat(301) }],
])('[B3] refuses a course with %s', (_what, change) => {
  expect(withCourse(change)).toBe(false);
});
it('[B4] spaces around the program and the codes are taken off', () => {
  const read = parseDocument({ ...good, program: ' BSA ', programName: ' Accountancy ', courses: [{ ...course(' A ', '1-1'), pre: [' B '] }] });
  expect([read?.program, read?.programName, read?.courses[0]?.code, read?.courses[0]?.pre]).toEqual(['BSA', 'Accountancy', 'A', ['B']]);
});
it('[B5] every action goes to its own address', async () => {
  const fetch = answer({ ok: true });
  await withdraw('a/b');
  await takeDown('a/b');
  await deleteAccount();
  await signOut();
  expect(fetch.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
    ['/api/submissions/a%2Fb/withdraw', 'POST'],
    ['/api/submissions/a%2Fb/takedown', 'POST'],
    ['/api/account', 'DELETE'],
    ['/api/auth/sign-out', 'POST'],
  ]);
  expect(sourcePath('a/b')).toBe('/api/submissions/a%2Fb/source');
});
it('[B6] an action our server did not confirm is a failure', async () => {
  answer({ ok: false });
  expect([await refused(withdraw('a')), await refused(takeDown('a')), await refused(deleteAccount())]).toEqual([UNKNOWN, UNKNOWN, UNKNOWN]);
});
it('[B7] reads the lists and one submission', async () => {
  const summary = { id: 'a', program: 'BSA', programName: 'Accountancy', batchId: '123', status: 'waiting', reason: '', sentAt: '2027-01-01' };
  const detail = { ...summary, submitter: { name: 'Ana', email: 'ana@test.local' }, note: '', base: '', source: { name: 'a.pdf', type: 'application/pdf' }, document: good };
  answer({ items: [summary] });
  expect(await getMine()).toEqual([summary]);
  answer({ waiting: [summary], published: [] });
  expect(await getQueue()).toEqual({ waiting: [summary], published: [] });
  const fetch = answer(detail);
  expect(await getSubmission('a/b')).toEqual(detail);
  expect(fetch.mock.calls[0]?.[0]).toBe('/api/submissions/a%2Fb');
});
it('[B8] an answer with parts missing is refused, not shown half empty', async () => {
  answer({});
  expect([await refused(getMe()), await refused(getMine()), await refused(getQueue()), await refused(getSubmission('a'))]).toEqual([UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN]);
  answer({ user: {}, signIn: { google: true, test: false } });
  expect(await refused(getMe())).toBe(UNKNOWN);
});
it('[B9] leaving the page stops the request and is not reported as a failure', async () => {
  const signals: unknown[] = [];
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
    signals.push(init?.signal);
    throw new DOMException('stopped', 'AbortError');
  });
  const { signal } = new AbortController();
  const names = await Promise.all([getMe(signal), getMine(signal), getQueue(signal), getSubmission('a', signal)].map((p) => p.catch((e: Error) => e.name)));
  expect(names).toEqual(['AbortError', 'AbortError', 'AbortError', 'AbortError']);
  expect(signals).toEqual([signal, signal, signal, signal]);
});
it('[B10] the test account is named after the email', async () => {
  const fetch = answer({});
  await signInForTesting('ana@test.local');
  expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({ email: 'ana@test.local', name: 'ana' });
});
