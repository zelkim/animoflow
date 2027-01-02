import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { getAllPrograms, getFlowchart } from './flowcharts';

const contract = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8');
const official = contract('checklist-BSCS-ST-123');
const corrected = JSON.stringify({ ...JSON.parse(official), courses: JSON.parse(official).courses.slice(0, 5) });
/** Answers our own server and animoAPI apart. null: no connection. */
function answer(own: [string, number] | null, animo: [string, number] | null) {
  vi.stubGlobal('fetch', async (url: string) => {
    if (url.endsWith('/v1/colleges')) return new Response('{}', { status: 404 });
    const [body, status] = (url.startsWith('/api/') ? own : animo) ?? [];
    if (body === undefined) throw new TypeError('Failed to fetch');
    return new Response(body, { status: status ?? 200 });
  });
}
const size = async () => {
  const f = await getFlowchart('BSCS-ST', '123');
  return f.found ? [f.value.courses.length, f.value.submitted] : f.message;
};
afterEach(() => void vi.unstubAllGlobals());

it('[B1] an approved submission is shown instead of the animoAPI flowchart, and marked', async () => {
  answer([corrected, 200], [official, 200]);
  expect(await size()).toEqual([5, true]);
});
it('[B2] an approved submission is enough, even when animoAPI has none or is down', async () => {
  answer([corrected, 200], [contract('not-found'), 404]);
  expect(await size()).toEqual([5, true]);
  answer([corrected, 200], null);
  expect(await size()).toEqual([5, true]);
});
it.each([
  ['has no approved submission', ['{"error":{"code":"not_found","message":"x"}}', 404] as [string, number]],
  ['is down', null],
  ['fails', ['<h1>502</h1>', 502] as [string, number]],
  ['answers in an unknown shape', ['{}', 200] as [string, number]],
])('[B3] when our server %s, the animoAPI flowchart is shown', async (_what, own) => {
  answer(own, [official, 200]);
  expect(await size()).toEqual([73, false]);
});
it('[B4] our server hanging does not hold up the flowchart', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', (url: string) => (url.startsWith('/api/') ? new Promise(() => {}) : Promise.resolve(new Response(official))));
  const shown = size();
  await vi.advanceTimersByTimeAsync(3000);
  vi.useRealTimers();
  expect(await shown).toEqual([73, false]);
});
it('[B5] programs and ID numbers that only exist as submissions are in the program list', async () => {
  const item = (program: string, batchId: string) => ({ program, programName: 'Bachelor of New Things', college: 'CCS', batchId });
  answer([JSON.stringify({ items: [item('BSCS-ST', '126'), item('BSNEW', '125'), item('BSCS-ST', '123')] }), 200], [contract('programs'), 200]);
  const programs = await getAllPrograms();
  expect(programs).toHaveLength(253);
  expect(programs.find((p) => p.program === 'BSCS-ST')?.batchIds).toEqual(['119', '120', '121', '122', '123', '124', '125', '126']);
  expect(programs.find((p) => p.program === 'BSNEW')).toEqual({ program: 'BSNEW', name: 'Bachelor of New Things', shortName: 'Bachelor of New Things', college: 'CCS', batchIds: ['125'] });
});
it('[B6] without our server the program list is the one from animoAPI', async () => {
  answer(null, [contract('programs'), 200]);
  expect(await getAllPrograms()).toHaveLength(252);
});
