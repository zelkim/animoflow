import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { Pool } from 'pg';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { course } from '../../tests/course';
import { createApi } from './api';
import { createAuth } from './auth';
import { SCHEMA } from './db';
import { readSettings } from './settings';
import { createStore, type NewSubmission } from './store';

// The real sign-in tables and the real better-auth, on a database in memory.
const ORIGIN = 'http://localhost:4321';
const lite = await PGlite.create();
const server = new PGLiteSocketServer({ db: lite, port: 0, host: '127.0.0.1' });
let pool: Pool;
let auth: Awaited<ReturnType<typeof createAuth>>;
let api: ReturnType<typeof createApi>;
beforeAll(async () => {
  const listening = new Promise<{ port: number }>((resolve) => server.addEventListener('listening', (e) => resolve((e as CustomEvent<{ port: number }>).detail)));
  await server.start();
  pool = new Pool({ connectionString: `postgres://postgres:x@127.0.0.1:${(await listening).port}/postgres`, max: 1 });
  const settings = readSettings({ APP_URL: ORIGIN, AUTH_SECRET: 'x'.repeat(32), DATABASE_URL: 'unused', GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', TEST_SIGN_IN: '1' });
  if (typeof settings === 'string') throw new Error(settings);
  for (const sql of SCHEMA) await pool.query(sql);
  auth = await createAuth(settings, pool);
  api = createApi({ db: pool, origin: ORIGIN, getUser: auth.getUser, signIn: { google: true, test: true } });
}, 30_000);
afterAll(async () => {
  await pool.end();
  await server.stop();
});
beforeEach(async () => {
  await pool.query('drop table if exists holds');
  await pool.query('delete from submission');
  await pool.query('delete from "user"');
});
afterEach(() => void vi.unstubAllGlobals());

const rows = async (sql: string, values: unknown[] = []) => (await pool.query(sql, values)).rows;
const count = async (table: string) => Number((await rows(`select count(*) n from ${table}`))[0].n);
const cookies = (r: Response) => r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
const post = (path: string, body: object, cookie = '') =>
  auth.handler(new Request(`${ORIGIN}/api/auth/${path}`, { method: 'POST', headers: { origin: ORIGIN, 'content-type': 'application/json', 'user-agent': 'Secret Browser', 'x-forwarded-for': '203.0.113.9', cookie }, body: JSON.stringify(body) }));
/** Signs someone up. Returns their cookie and id. */
async function join(name: string) {
  const response = await post('sign-up/email', { email: `${name}@test.local`, password: 'only-works-on-localhost', name });
  return { cookie: cookies(response), id: (await rows('select id from "user" where name = $1', [name]))[0].id as string, name };
}
type Person = Awaited<ReturnType<typeof join>>;
async function sent(by: Person, program: string, change: Partial<NewSubmission> = {}) {
  const id = crypto.randomUUID();
  const document = { program, programName: 'Some Program', college: 'CCS', batchId: '125', courses: [course('A', '1-1')] };
  await createStore(pool).add({ id, user: { id: by.id, name: by.name, email: `${by.name}@test.local` }, document, base: '', note: `note of ${by.name}`, source: { name: `${by.name}.pdf`, type: 'application/pdf', bytes: new TextEncoder().encode(`%PDF- ${by.name}`) }, ...change });
  return id;
}
const ask = (method: string, path: string, cookie = '', headers: Record<string, string> = { origin: ORIGIN }) => api(new Request(`${ORIGIN}/api/${path}`, { method, headers: { ...headers, cookie } }));
const erase = (person: Person) => ask('DELETE', 'account', person.cookie);

describe('signing in', () => {
  it('[B1] keeps no IP address and no browser details', async () => {
    const ana = await join('ana');
    expect((await auth.getUser(new Request(ORIGIN, { headers: { cookie: ana.cookie } })))?.name).toBe('ana');
    const everything = JSON.stringify([await rows('select * from session'), await rows('select * from "user"')]);
    expect(everything).not.toMatch(/203\.0\.113\.9|Secret Browser/);
  });
  it('[B2] with Google signs the person in, and keeps no Google tokens and no picture', async () => {
    const part = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const idToken = `${part({ alg: 'RS256' })}.${part({ iss: 'https://accounts.google.com', aud: 'id', sub: '42', email: 'ana@dlsu.edu.ph', email_verified: true, name: 'Ana', picture: 'https://pic.test/ana.png', exp: 4e9, iat: 1 })}.signature`;
    vi.stubGlobal('fetch', async () => Response.json({ access_token: 'secret-access', refresh_token: 'secret-refresh', id_token: idToken, token_type: 'Bearer', expires_in: 3600, scope: 'openid' }));
    // The first time makes the account, the second time updates it.
    for (let visit = 0; visit < 2; visit++) {
      const start = await post('sign-in/social', { provider: 'google', callbackURL: '/submit' });
      const state = new URL((await start.clone().json()).url).searchParams.get('state');
      const back = await auth.handler(new Request(`${ORIGIN}/api/auth/callback/google?code=abc&state=${state}`, { headers: { cookie: cookies(start), 'user-agent': 'Secret Browser' } }));
      expect(back.headers.get('location')).toMatch(/\/submit$/);
      expect((await auth.getUser(new Request(ORIGIN, { headers: { cookie: cookies(back) } })))?.email).toBe('ana@dlsu.edu.ph');
    }
    const everything = JSON.stringify([await rows('select * from account'), await rows('select * from "user"'), await rows('select * from session')]);
    expect(everything).not.toMatch(/secret-access|secret-refresh|signature|pic\.test|Secret Browser/);
  });
});

describe('deleting an account', () => {
  it('[B3] erases the person, signs them out everywhere, and erases what was not approved', async () => {
    const ana = await join('ana');
    const elsewhere = cookies(await post('sign-in/email', { email: 'ana@test.local', password: 'only-works-on-localhost' }));
    await sent(ana, 'WAIT');
    await createStore(pool).decline(await sent(ana, 'DECL'), 'rev', 'no');
    expect((await erase(ana)).status).toBe(200);
    expect([await count('"user"'), await count('session'), await count('account'), await count('submission')]).toEqual([0, 0, 0, 0]);
    expect([(await ask('GET', 'submissions', ana.cookie)).status, (await ask('GET', 'submissions', elsewhere)).status]).toEqual([401, 401]);
  });
  it('[B4] keeps an approved flowchart public, with nothing left that says who sent it', async () => {
    const ana = await join('ana');
    const id = await sent(ana, 'GOOD');
    await createStore(pool).approve(id, 'rev');
    await erase(ana);
    expect((await ask('GET', 'published?program=GOOD&id=125')).status).toBe(200);
    const [row] = await rows('select * from submission');
    expect(JSON.stringify(row)).not.toMatch(/ana/);
    expect([row.user_id, row.source.length]).toEqual(['', 0]);
  });
  it('[B5] leaves everyone else alone', async () => {
    const [ana, ben] = [await join('ana'), await join('ben')];
    const id = await sent(ben, 'BENS');
    await erase(ana);
    expect(await rows('select name from "user"')).toEqual([{ name: 'ben' }]);
    expect(await rows('select id, user_name, note from submission')).toEqual([{ id, user_name: 'ben', note: 'note of ben' }]);
    expect((await ask('GET', 'submissions', ben.cookie)).status).toBe(200);
  });
  it('[B6] forgets which decisions a reviewer made, also on their own flowchart', async () => {
    const [rev, ben] = [await join('rev'), await join('ben')];
    const store = createStore(pool);
    await store.approve(await sent(ben, 'ONE'), rev.id);
    await store.approve(await sent(rev, 'TWO'), rev.id);
    await erase(rev);
    expect(await rows('select program, user_name, reviewer_id from submission order by program')).toEqual([{ program: 'ONE', user_name: 'ben', reviewer_id: null }, { program: 'TWO', user_name: '', reviewer_id: null }]);
  });
  it('[B7] needs someone signed in, and is refused from another website', async () => {
    const ana = await join('ana');
    expect([(await ask('DELETE', 'account')).status, (await ask('DELETE', 'account', ana.cookie, { origin: 'https://evil.test' })).status]).toEqual([401, 403]);
    expect(await count('"user"')).toBe(1);
  });
  it('[B8] that fails halfway changes nothing', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const ana = await join('ana');
    await sent(ana, 'WAIT');
    await pool.query('create table holds (user_id text references "user" (id))');
    await pool.query('insert into holds select id from "user"');
    expect((await erase(ana)).status).toBe(500);
    await pool.query('select 1').catch(() => null); // PGlite drops the connection after a refused query, Postgres does not
    expect([await count('"user"'), await count('session'), await count('submission')]).toEqual([1, 1, 1]);
    quiet.mockRestore();
  });
});

describe('uploaded files', () => {
  const age = (id: string, days: number) => pool.query(`update submission set sent_at = now() - interval '90 days', decided_at = now() - make_interval(days => $2) where id = $1`, [id, days]);
  const files = async () => Object.fromEntries((await rows('select program, source_name, length(source) size from submission')).map((r) => [r.program, [r.source_name, Number(r.size)]]));
  it('[B9] are erased 30 days after a decision or withdrawal, name included, and not before', async () => {
    const ana = await join('ana');
    const store = createStore(pool);
    const [old, recent, back, waiting] = [await sent(ana, 'OLD'), await sent(ana, 'RECENT'), await sent(ana, 'BACK'), await sent(ana, 'WAITING')];
    await store.approve(old, 'rev');
    await store.approve(recent, 'rev');
    await store.withdraw(back);
    await age(old, 31);
    await age(recent, 29);
    await age(back, 31);
    await pool.query(`update submission set sent_at = now() - interval '90 days' where id = $1`, [waiting]);
    await store.eraseOldSources();
    expect(await files()).toEqual({ OLD: ['', 0], RECENT: ['ana.pdf', 9], BACK: ['', 0], WAITING: ['ana.pdf', 9] });
    expect((await ask('GET', 'published?program=OLD&id=125')).status).toBe(200);
  });
  it('[B10] that were erased are answered with a reason', async () => {
    const ana = await join('ana');
    const id = await sent(ana, 'OLD');
    await createStore(pool).approve(id, 'rev');
    await age(id, 31);
    await createStore(pool).eraseOldSources();
    const response = await ask('GET', `submissions/${id}/source`, ana.cookie);
    expect([response.status, (await response.json()).error.message]).toEqual([410, 'This file was erased. We keep files for 30 days after a decision.']);
  });
  it('[B11] a withdrawal counts as a decision', async () => {
    const ana = await join('ana');
    await createStore(pool).withdraw(await sent(ana, 'BACK'));
    expect((await rows('select decided_at from submission'))[0].decided_at).toBeInstanceOf(Date);
  });
});
