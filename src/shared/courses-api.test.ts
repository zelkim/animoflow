import { afterEach, expect, it, vi } from 'vitest';
import { getCourse, getCourses } from './animoapi';
import { formatIds } from './format';

const answer = (body: unknown, status = 200) => {
  const asked: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => (asked.push(url), new Response(JSON.stringify(body), { status })));
  return asked;
};
afterEach(() => void vi.unstubAllGlobals());

it('[B1] searches courses by what someone typed, safely written into the address', async () => {
  const asked = answer({ total: 0, limit: 50, offset: 0, items: [] });
  expect(await getCourses('a & b', 50)).toEqual({ total: 0, items: [] });
  expect(asked[0]).toMatch(/\/v1\/courses\?limit=50&q=a%20%26%20b$/);
  await getCourses('', 50);
  expect(asked[1]).toMatch(/\/v1\/courses\?limit=50$/);
});
it('[B2] a course that does not exist is a normal answer', async () => {
  answer({ error: { code: 'not_found', message: 'No course "NOPE".' } }, 404);
  expect(await getCourse('NOPE')).toEqual({ found: false, message: 'No course "NOPE".' });
});
it('[B3] ID numbers read as ranges', () => {
  expect([formatIds(['125', '119', '120', '121']), formatIds(['123'])]).toEqual(['119–121, 125', '123']);
});
