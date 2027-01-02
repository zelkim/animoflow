import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { closestId } from './closest';
import { getAllPrograms, getClosestFlowchart, newestId } from './flowcharts';

const contract = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8');
const program = (code: string, ...batchIds: string[]) => ({ program: code, name: code, shortName: code, college: 'CCS', batchIds });
/** BSA has only ID 123. Another program sets how far the IDs go. */
function answer(newest: string, published: object[] = []) {
  vi.stubGlobal('fetch', async (url: string) => {
    if (url === '/api/published') return new Response(JSON.stringify({ items: published }));
    if (url.startsWith('/api/')) return new Response('{}', { status: 404 });
    const at = new URL(url).pathname;
    if (at === '/v1/programs') return new Response(JSON.stringify({ items: [program('BSA', '123'), program('OTHER', newest)] }));
    return at.toLowerCase() === '/v1/checklists/bsa/123' ? new Response(contract('checklist-BSA-123')) : new Response(contract('not-found'), { status: 404 });
  });
}
const borrowed = async (id: string, code = 'BSA') => {
  const found = await getClosestFlowchart(code, id);
  return found.found ? found.value.standsInFor : 'none';
};
afterEach(() => void vi.unstubAllGlobals());

it('[B1] borrows for up to two IDs after the newest of the program, and no further', async () => {
  answer('126');
  expect([await borrowed('124'), await borrowed('125'), await borrowed('126')]).toEqual(['124', '125', 'none']);
});
it('[B2] does not borrow for an ID that no program has yet', async () => {
  answer('124');
  expect([await borrowed('124'), await borrowed('125')]).toEqual(['124', 'none']);
});
it('[B3] finds the program however its code is typed', async () => {
  answer('126');
  expect(await borrowed('124', 'bsa')).toBe('124');
});
it('[B4] takes the older of two equally close IDs, in whatever order they come', () => {
  expect([closestId(['125', '123'], '124', '126'), closestId(['123', '125'], '124', '126')]).toEqual(['123', '123']);
});
it('[B5] the newest ID is the highest of all programs, and 0 without any', () => {
  expect([newestId([program('A', '119', '126'), program('B', '123')]), newestId([])]).toEqual(['126', '0']);
});
it('[B6] an approved submission for an older ID is listed in its place', async () => {
  answer('126', [{ program: 'bsa', programName: 'x', college: 'RVRCOB', batchId: '121' }]);
  expect((await getAllPrograms()).map((p) => [p.program, p.batchIds])).toEqual([['BSA', ['121', '123']], ['OTHER', ['126']]]);
});
