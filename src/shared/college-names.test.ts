import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { course } from '../../tests/course';
import { getColleges } from './animoapi';
import { collegeChoices } from './colleges';
import { getAllPrograms } from './flowcharts';
import { parseDocument } from './submission';

const contract = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8');
const saved: { college: string; shortName: string }[] = JSON.parse(contract('colleges')).items;
/** What /v1/colleges answers. null: nothing, ever. */
function answer(colleges: (() => Response) | null) {
  vi.stubGlobal('fetch', async (url: string) => {
    if (url.startsWith('/api/')) return new Response('{}', { status: 404 });
    if (!url.endsWith('/v1/colleges')) return new Response(contract('programs'));
    return colleges ? colleges() : new Promise(() => {});
  });
}
const titles = async () => [...new Set((await getAllPrograms()).map((p) => p.collegeTitle))];
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('[B1] reads the real colleges', async () => {
  answer(() => new Response(contract('colleges')));
  const colleges = await getColleges();
  expect(colleges.map((c) => c.college)).toEqual(['BAGCED', 'CCS', 'CLA', 'CLTSOE', 'COS', 'RVRCOB']);
  expect(colleges.find((c) => c.college === 'CLTSOE')).toMatchObject({ name: 'Carlos L. Tiu School of Economics', shortName: 'Economics' });
});
it('[B2] every program has the name animoAPI gives its college', async () => {
  answer(() => new Response(contract('colleges')));
  expect((await titles()).sort()).toEqual(['Business (RVRCOB)', 'Computer Studies (CCS)', 'Economics (CLTSOE)', 'Education (BAGCED)', 'Liberal Arts (CLA)', 'Science (COS)']);
});
it('[I1] without college names the programs are still listed', async () => {
  answer(() => new Response('down', { status: 500 }));
  expect([(await getAllPrograms()).length, await titles()]).toEqual([252, [undefined]]);
  vi.useFakeTimers();
  answer(null);
  const late = getAllPrograms();
  await vi.advanceTimersByTimeAsync(3000);
  expect(await late).toHaveLength(252);
});
it('[B3] the Submit form offers the colleges of animoAPI, and Law and Engineering', () => {
  expect(collegeChoices(saved)).toEqual([
    { value: 'BAGCED', label: 'Education (BAGCED)' }, { value: 'CCS', label: 'Computer Studies (CCS)' }, { value: 'CLA', label: 'Liberal Arts (CLA)' }, { value: 'CLTSOE', label: 'Economics (CLTSOE)' },
    { value: 'COL', label: 'Law (COL)' }, { value: 'COS', label: 'Science (COS)' }, { value: 'GCOE', label: 'Engineering (GCOE)' }, { value: 'RVRCOB', label: 'Business (RVRCOB)' },
  ]);
});
it('[B4] without names the form still offers every college, by its code', () => {
  expect(collegeChoices([]).map((c) => c.label)).toEqual(['BAGCED', 'CCS', 'CLA', 'CLTSOE', 'Law (COL)', 'COS', 'Engineering (GCOE)', 'RVRCOB']);
});
it('[R1] a flowchart of any college can be sent in', () => {
  const sent = (college: string) => parseDocument({ program: 'X1', programName: 'Test', college, batchId: '123', courses: [course('A', '1-1')] })?.college;
  expect([...saved.map((c) => c.college), 'COL', 'GCOE'].filter((c) => sent(c) !== c)).toEqual([]);
});
