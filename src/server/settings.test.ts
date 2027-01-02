import { expect, it } from 'vitest';
import { isReviewer, readSettings } from './settings';

const env = { APP_URL: 'https://flow.animo.li', AUTH_SECRET: 'x'.repeat(32), DATABASE_URL: 'postgres://db', GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', REVIEWERS: ' Rev@dlsu.edu.ph, two@gmail.com ' };
const read = (change: Record<string, string | undefined> = {}) => {
  const s = readSettings({ ...env, ...change });
  if (typeof s === 'string') throw new Error(s);
  return s;
};

it('[B1] reads the address, Google client and reviewers', () => {
  const s = read();
  expect([s.url, s.google, s.reviewers, s.testSignIn]).toEqual(['https://flow.animo.li', { clientId: 'id', clientSecret: 'secret' }, ['rev@dlsu.edu.ph', 'two@gmail.com'], false]);
});
it.each(['APP_URL', 'AUTH_SECRET', 'DATABASE_URL'])('[B2] without %s it says which setting is missing', (name) => {
  expect(readSettings({ ...env, [name]: undefined })).toBe(`${name} is not set`);
});
it('[B3] a short secret is refused', () => {
  expect(readSettings({ ...env, AUTH_SECRET: 'short' })).toBe('AUTH_SECRET needs at least 32 characters');
});
it.each([
  ['http://localhost:4321', true],
  ['http://127.0.0.1:4321', true],
  ['https://flow.animo.li', false],
  ['https://localhost.evil.com', false],
])('[B4] the test sign-in at %s is allowed: %s', (APP_URL, allowed) => {
  expect(read({ APP_URL, TEST_SIGN_IN: '1' }).testSignIn).toBe(allowed);
});
it('[B5] the test sign-in stays off unless asked for', () => {
  expect(read({ APP_URL: 'http://localhost:4321' }).testSignIn).toBe(false);
});
it('[B6] a reviewer is someone on the list whose email Google has confirmed', () => {
  expect([['REV@dlsu.edu.ph', true], ['rev@dlsu.edu.ph', false], ['other@dlsu.edu.ph', true]].map(([email, emailVerified]) => isReviewer(read(), { email: String(email), emailVerified: Boolean(emailVerified) }))).toEqual([true, false, false]);
});
it('[B7] half a Google client is none, and a broken address is refused', () => {
  expect([read({ GOOGLE_CLIENT_SECRET: undefined }).google, read({ GOOGLE_CLIENT_ID: '' }).google]).toEqual([null, null]);
  expect(readSettings({ ...env, APP_URL: 'flow.animo.li' })).toBe('APP_URL is not an address');
});
it('[B8] the database gets ten connections unless told otherwise, and an empty reviewer list has nobody', () => {
  expect([read().databasePool, read({ DATABASE_POOL: '1' }).databasePool, read({ REVIEWERS: ' , ' }).reviewers]).toEqual([10, 1, []]);
});
