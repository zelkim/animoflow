import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { ApiError, getCourse, getCourses } from './animoapi';

const contract = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8');
const answer = (body: string, status = 200) => {
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => new Response(body, { status }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
};
const fault = (p: Promise<unknown>) => p.then(() => 'none', (e: unknown) => (e instanceof ApiError ? e.fault : 'not an ApiError'));
afterEach(() => void vi.unstubAllGlobals());

it('[B1] reads a real course, with the programs that have it', async () => {
  const fetch = answer(contract('course-CCPROG2'));
  const found = await getCourse('CC/PROG 2');
  expect(fetch.mock.calls[0]?.[0]).toMatch(/\/v1\/courses\/CC%2FPROG%202$/);
  expect(found.found && [found.value.code, found.value.variants.some((v) => v.usedBy.some((u) => u.program === 'BSCS-ST' && u.batchIds.includes('123')))]).toEqual(['CCPROG2', true]);
});
it('[B2] reads the real course list', async () => {
  answer(contract('courses'));
  const { total, items } = await getCourses('', 50);
  expect([total >= items.length, items.length > 0, items.every((c) => c.code !== '' && c.batchIds.length > 0 && c.programCount > 0)]).toEqual([true, true, true]);
});
it('[B3] a missing course without a reason gets our own words', async () => {
  answer('<h1>404</h1>', 404);
  expect(await getCourse('NOPE')).toEqual({ found: false, message: 'There is no course NOPE.' });
});
it.each(['{}', '{"code":"X","variants":[{"title":"X","units":3,"unitType":"academic","usedBy":[{}]}]}', '{"code":"X","variants":[{}]}'])('[B4] a course in the wrong shape (%s) is a source problem', async (body) => {
  answer(body);
  expect(await fault(getCourse('X'))).toBe('source');
});
it('[B5] a course list in the wrong shape is a source problem', async () => {
  answer('{"total":1,"items":[{"code":"X"}]}');
  expect(await fault(getCourses('', 50))).toBe('source');
});
it('[B6] spaces around a search are ignored, and a very long one is cut', async () => {
  const fetch = answer('{"total":0,"items":[]}');
  await getCourses('   ', 50);
  await getCourses(`  ${'x'.repeat(150)}`, 50);
  expect(fetch.mock.calls.map(([url]) => new URL(url).search)).toEqual(['?limit=50', `?limit=50&q=${'x'.repeat(100)}`]);
});
it('[B7] leaving the page stops the request', async () => {
  const fetch = answer('{"total":0,"items":[]}');
  const { signal } = new AbortController();
  await getCourses('', 50, signal);
  expect(fetch.mock.calls[0]?.[1]?.signal).toBe(signal);
});
