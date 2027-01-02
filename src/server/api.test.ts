import { PGlite } from '@electric-sql/pglite';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { course } from '../../tests/course';
import { createApi, type User } from './api';
import { SCHEMA } from './db';

const db = new PGlite();
const ORIGIN = 'https://flow.test';
const person = (id: string, reviewer = false): User => ({ id, name: `${id} Santos`, email: `${id}@dlsu.edu.ph`, reviewer });
const [ana, ben, rev] = [person('ana'), person('ben'), person('rev', true)];
beforeAll(async () => {
  for (const sql of SCHEMA) await db.query(sql);
}, 30_000);
beforeEach(async () => {
  if (SCHEMA.length) await db.query('delete from submission');
});

function call(user: User | null, method: string, path: string, body?: FormData | object, headers: Record<string, string> = {}) {
  const api = createApi({ db, origin: ORIGIN, getUser: async () => user, signIn: { google: true, test: false } });
  const sent = body instanceof FormData ? body : body && JSON.stringify(body);
  return api(new Request(`${ORIGIN}/api/${path}`, { method, headers: { ...(method === 'GET' ? {} : { origin: ORIGIN }), ...headers }, ...(sent ? { body: sent } : {}) }));
}
const PDF = '%PDF-1.7\n1 0 obj';
const doc = (change: object = {}) => ({ program: 'BSNEW', programName: 'Bachelor of New Things', college: 'CCS', batchId: '125', courses: [course('A', '1-1'), course('PE', '1-1', { units: 2, unitType: 'non-academic' }), course('B', '1-2', { pre: ['A'] })], ...change });
function form({ document = doc() as unknown, file = new File([PDF], 'checklist.pdf', { type: 'application/pdf' }) as File | null, id = crypto.randomUUID() as string, base = '' } = {}) {
  const data = new FormData();
  data.set('id', id);
  data.set('document', typeof document === 'string' ? document : JSON.stringify(document));
  data.set('base', base);
  data.set('note', 'From the college website');
  if (file) data.set('source', file);
  return data;
}
const send = async (user: User, what: Parameters<typeof form>[0] = {}) => {
  const id = what.id ?? crypto.randomUUID();
  const response = await call(user, 'POST', 'submissions', form({ ...what, id }));
  return { id, status: response.status, body: await response.json() };
};
const json = async (r: Promise<Response>) => {
  const response = await r;
  return { status: response.status, body: await response.json() };
};
const published = (q = '?program=BSNEW&id=125') => json(call(null, 'GET', `published${q}`));
const decide = (user: User | null, id: string, body: object) => json(call(user, 'POST', `submissions/${id}/decision`, body));
const statuses = async (user: User) => (await json(call(user, 'GET', 'submissions'))).body.items.map((s: { status: string; reason: string }) => [s.status, s.reason]);

describe('submitting', () => {
  it('[B1] needs someone signed in', async () => {
    expect((await call(null, 'POST', 'submissions', form())).status).toBe(401);
  });
  it('[B2] keeps the flowchart waiting, and shows it only to its sender', async () => {
    expect((await send(ana)).status).toBe(201);
    expect([await statuses(ana), await statuses(ben)]).toEqual([[['waiting', '']], []]);
    expect((await published()).status).toBe(404);
  });
  it('[B3] sending the same one twice, as after a lost answer, keeps one', async () => {
    const { id } = await send(ana);
    expect((await send(ana, { id })).status).toBe(201);
    expect(await statuses(ana)).toHaveLength(1);
    expect((await send(ben, { id })).status).toBe(409);
  });
  it('[B4] stops at five waiting, also when they arrive at once, and has room again after withdrawing', async () => {
    const all = await Promise.all(Array.from({ length: 7 }, () => send(ana)));
    expect(all.map((r) => r.status).sort()).toEqual([201, 201, 201, 201, 201, 409, 409]);
    expect(all.find((r) => r.status === 409)?.body.error.message).toBe('You already have 5 flowcharts waiting for review. Withdraw one, or wait until one is reviewed.');
    const sent = all.find((r) => r.status === 201);
    expect((await call(ana, 'POST', `submissions/${sent?.id}/withdraw`)).status).toBe(200);
    expect((await send(ana)).status).toBe(201);
  });
  it('[B5] only the sender can withdraw, and only while it waits', async () => {
    const { id } = await send(ana);
    expect((await call(ben, 'POST', `submissions/${id}/withdraw`)).status).toBe(404);
    expect((await call(ana, 'POST', `submissions/${id}/withdraw`)).status).toBe(200);
    expect((await call(ana, 'POST', `submissions/${id}/withdraw`)).status).toBe(409);
    expect(await statuses(ana)).toEqual([['withdrawn', '']]);
  });
  it.each([
    ['is not JSON', '{'],
    ['has an unknown college', doc({ college: 'XYZ' })],
    ['has a course in term 9', doc({ courses: [{ ...course('A', '1-1'), terms: [{ year: 1, term: 9 }] }] })],
    ['has a title of 10,000 letters', doc({ courses: [course('A', '1-1', { title: 'x'.repeat(10_000) })] })],
    ['uses a code twice', doc({ courses: [course('A', '1-1'), course('A', '1-2')] })],
    ['has prerequisites in a circle', doc({ courses: [course('A', '1-1', { pre: ['B'] }), course('B', '1-2', { pre: ['A'] })] })],
  ])('[B6] a flowchart that %s is refused by the server', async (_what, document) => {
    expect((await send(ana, { document })).status).toBe(422);
    expect(await statuses(ana)).toEqual([]);
  });
  it.each([
    ['is missing', null],
    ['is a web page named .pdf', new File(['<script>alert(1)</script>'], 'x.pdf', { type: 'application/pdf' })],
    ['is an SVG', new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], 'x.svg', { type: 'image/svg+xml' })],
    ['is empty', new File([], 'x.pdf', { type: 'application/pdf' })],
  ])('[B7] a source that %s is refused', async (_what, file) => {
    expect((await send(ana, { file })).status).toBe(422);
  });
  it('[B8] a source over 10 MB is refused', async () => {
    expect((await send(ana, { file: new File([PDF, new Uint8Array(10 * 1024 * 1024)], 'x.pdf') })).status).toBe(413);
  });
});

describe('reviewing', () => {
  it('[B9] is refused to everyone but reviewers, whatever they ask for', async () => {
    const { id } = await send(ana);
    const asks = (user: User | null) => Promise.all([call(user, 'GET', 'queue'), call(user, 'POST', `submissions/${id}/decision`, { approve: true, reason: '' }), call(user, 'POST', `submissions/${id}/takedown`)]).then((all) => all.map((r) => r.status));
    expect([await asks(null), await asks(ana), await asks(ben)]).toEqual([[401, 401, 401], [403, 403, 403], [403, 403, 403]]);
  });
  it('[B10] shows who sent it, the note and the source to a reviewer', async () => {
    const { id } = await send(ana, { base: 'abc12345' });
    const queue = await json(call(rev, 'GET', 'queue'));
    expect(queue.body.waiting.map((s: { id: string }) => s.id)).toEqual([id]);
    const { body } = await json(call(rev, 'GET', `submissions/${id}`));
    expect([body.submitter, body.note, body.base, body.source, body.document.courses.length]).toEqual([{ name: 'ana Santos', email: 'ana@dlsu.edu.ph' }, 'From the college website', 'abc12345', { name: 'checklist.pdf', type: 'application/pdf' }, 3]);
  });
  it('[B11] the source opens for reviewers and its sender only, as the kind of file it is', async () => {
    const { id } = await send(ana, { file: new File([PDF], 'my "list"\n.pdf', { type: 'text/html' }) });
    const get = (user: User | null) => call(user, 'GET', `submissions/${id}/source`);
    const response = await get(rev);
    expect([response.headers.get('content-type'), response.headers.get('x-content-type-options'), await response.text()]).toEqual(['application/pdf', 'nosniff', PDF]);
    expect([(await get(ana)).status, (await get(ben)).status, (await get(null)).status]).toEqual([200, 404, 401]);
  });
  it('[B12] approving publishes it at once, in the format of animoAPI', async () => {
    const { id } = await send(ana);
    expect((await decide(rev, id, { approve: true, reason: '' })).status).toBe(200);
    const { status, body } = await published();
    expect([status, body.program, body.programName, body.courseCount, body.termTotals]).toEqual([200, 'BSNEW', 'Bachelor of New Things', 3, [
      { year: 1, term: 1, academicYear: '2025-2026', academicUnits: 3, nonAcademicUnits: 2 },
      { year: 1, term: 2, academicYear: '2025-2026', academicUnits: 3, nonAcademicUnits: 0 },
    ]]);
    expect((await published('')).body.items).toEqual([{ program: 'BSNEW', programName: 'Bachelor of New Things', college: 'CCS', batchId: '125' }]);
    expect(await statuses(ana)).toEqual([['approved', '']]);
  });
  it('[B13] nothing public says who sent it', async () => {
    const { id } = await send(ana);
    await decide(rev, id, { approve: true, reason: '' });
    const one = await published();
    expect(one.status).toBe(200);
    const all = JSON.stringify([one, await published('')]);
    expect(all).not.toMatch(/ana|Santos|dlsu\.edu|college website/);
  });
  it('[B14] declining needs a reason, which the sender sees', async () => {
    const { id } = await send(ana);
    expect((await decide(rev, id, { approve: false, reason: '  ' })).status).toBe(422);
    expect((await decide(rev, id, { approve: false, reason: 'The PDF is for ID 124' })).status).toBe(200);
    expect([await statuses(ana), (await published()).status]).toEqual([[['declined', 'The PDF is for ID 124']], 404]);
  });
  it('[B15] a submission is decided once', async () => {
    const { id } = await send(ana);
    const both = await Promise.all([decide(rev, id, { approve: true, reason: '' }), decide(rev, id, { approve: false, reason: 'no' })]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
  });
  it('[B16] a newer approved one replaces the one before, and taking it down brings neither back', async () => {
    const [first, second] = [await send(ana), await send(ben, { document: doc({ courses: [course('Z', '1-1')] }) })];
    await decide(rev, first.id, { approve: true, reason: '' });
    await decide(rev, second.id, { approve: true, reason: '' });
    expect([(await published()).body.courseCount, await statuses(ana)]).toEqual([1, [['replaced', '']]]);
    expect((await call(rev, 'POST', `submissions/${second.id}/takedown`)).status).toBe(200);
    expect([(await published()).status, await statuses(ben)]).toEqual([404, [['taken_down', '']]]);
  });
});

describe('every request', () => {
  it('[B17] that changes something is refused from another website', async () => {
    const { id } = await send(ana);
    expect((await call(ana, 'POST', `submissions/${id}/withdraw`, undefined, { origin: 'https://evil.test' })).status).toBe(403);
    expect(await statuses(ana)).toEqual([['waiting', '']]);
  });
  it('[B18] says who is signed in and how to sign in', async () => {
    expect((await json(call(null, 'GET', 'me'))).body).toEqual({ user: null, signIn: { google: true, test: false } });
    expect((await json(call(rev, 'GET', 'me'))).body.user).toEqual({ name: 'rev Santos', email: 'rev@dlsu.edu.ph', reviewer: true });
  });
  it.each(['submissions/not-a-uuid', 'submissions/6f0c1f5e-0000-4000-8000-000000000000', 'nothing/here'])('[B19] for something that does not exist (%s) gets a 404', async (path) => {
    expect((await call(rev, 'GET', path)).status).toBe(404);
  });
});

describe('mistakes and failures', () => {
  it('[B20] a reviewer cannot withdraw what someone else sent', async () => {
    const { id } = await send(ana);
    expect((await call(rev, 'POST', `submissions/${id}/withdraw`)).status).toBe(404);
    expect(await statuses(ana)).toEqual([['waiting', '']]);
  });
  it('[B21] a decision that says neither yes nor no changes nothing', async () => {
    const { id } = await send(ana);
    expect([(await decide(rev, id, {})).status, (await decide(rev, id, { approve: 'yes' })).status]).toEqual([422, 422]);
    expect(await statuses(ana)).toEqual([['waiting', '']]);
  });
  it('[B22] only something published can be taken down', async () => {
    const { id } = await send(ana);
    expect((await call(rev, 'POST', `submissions/${id}/takedown`)).status).toBe(409);
  });
  it('[B23] a published flowchart has every detail of its courses, with the right school years', async () => {
    const { id } = await send(ana);
    await decide(rev, id, { approve: true, reason: '' });
    expect((await published()).body.courses[2]).toEqual({ ...course('B', '1-2', { pre: ['A'] }), terms: [{ year: 1, term: 2, academicYear: '2025-2026' }] });
  });
  it('[B24] a body that is no form is refused, and an endless note is cut', async () => {
    expect((await call(ana, 'POST', 'submissions', { hello: 1 })).status).toBe(422);
    const form2 = form();
    form2.set('note', 'x'.repeat(5000));
    await call(ana, 'POST', 'submissions', form2);
    expect((await json(call(rev, 'GET', `submissions/${form2.get('id')}`))).body.note).toHaveLength(500);
  });
  it('[B25] when the database fails, the answer says nothing about why', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = createApi({ db: { query: async () => { throw new Error('password for postgres'); } }, origin: ORIGIN, getUser: async () => ana, signIn: { google: true, test: false } });
    const { status, body } = await json(broken(new Request(`${ORIGIN}/api/submissions`)));
    expect([status, body]).toEqual([500, { error: { message: 'Our server could not do this. Try again in a minute.' } }]);
    expect(quiet).toHaveBeenCalledTimes(1);
    quiet.mockRestore();
  });
  it('[B26] private answers are never kept by the browser', async () => {
    expect((await call(ana, 'GET', 'submissions')).headers.get('cache-control')).toBe('no-store');
  });
});
