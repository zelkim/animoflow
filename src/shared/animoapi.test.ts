import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getChecklist, getPrograms } from './animoapi';

// Real responses, saved from api.animo.li. `pnpm contracts` refreshes them.
const contract = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8');
const answer = (body: string, status = 200) => {
  const fetch = vi.fn(async (_url: string) => new Response(body, { status }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
};
afterEach(() => void vi.unstubAllGlobals());
const fault = (p: Promise<unknown>) => p.then(() => 'none', (e: unknown) => (e instanceof ApiError ? e.fault : 'not an ApiError'));

describe('animoAPI', () => {
  it('[B1] reads the real program list', async () => {
    answer(contract('programs'));
    const programs = await getPrograms();
    expect(programs).toHaveLength(203);
    expect(programs.find((p) => p.program === 'BSCS-ST')).toEqual({ program: 'BSCS-ST', name: 'Bachelor of Science in Computer Science Major in Software Technology', shortName: 'Computer Science Major in Software Technology', college: 'CCS', batchIds: ['119', '120', '121', '122', '123', '124', '125'] });
  });
  it('[B2] reads a real checklist with its terms', async () => {
    answer(contract('checklist-BSCS-ST-123'));
    const result = await getChecklist('BSCS-ST', '123');
    expect(result.found && result.value.courses[0]).toEqual({
      code: 'CCPROG1', title: 'Logic Formulation and Introductory Programming', units: 3,
      terms: [{ year: 1, term: 1, academicYear: '2023-2024' }], pre: [], softPre: [], coreq: [], preNotes: '', unitType: 'academic', sharesUnitsWith: [],
    });
  });
  it('[B3] asks for a program whose name has spaces and brackets', async () => {
    const fetch = answer(contract('not-found'), 404);
    await getChecklist('AB-PSM (Fast Track)', '118');
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.animo.li/v1/checklists/AB-PSM%20(Fast%20Track)/118');
  });
  it('[B4] a checklist that does not exist is an answer, with the reason animoAPI gives', async () => {
    answer(contract('not-found'), 404);
    expect(await getChecklist('BSCS-ST', '99')).toEqual({ found: false, message: 'No BSCS-ST checklist for ID 99. Available IDs: 119, 120, 121, 122, 123, 124, 125.' });
  });
  it.each([
    [429, 'busy'],
    [500, 'source'],
    [404, 'source'],
  ])('[B5] status %i on the program list is a "%s" problem', async (status, expected) => {
    answer('{"error":{"code":"x","message":"y"}}', status);
    expect(await fault(getPrograms())).toBe(expected);
  });
  it('[B6] no connection is a network problem', async () => {
    vi.stubGlobal('fetch', async () => { throw new TypeError('Failed to fetch'); });
    expect(await fault(getPrograms())).toBe('network');
  });
  it.each(['<html>gateway</html>', '{"items":[{"program":1}]}'])('[B7] an answer in the wrong shape (%s) is a source problem, not a crash later', async (body) => {
    answer(body);
    expect(await fault(getPrograms())).toBe('source');
  });
  it('[B8] leaving the page is not reported as a failure', async () => {
    vi.stubGlobal('fetch', async () => { throw new DOMException('stopped', 'AbortError'); });
    expect(await getPrograms().catch((e: Error) => e.name)).toBe('AbortError');
  });
});

it('[B9] reads the program name and the printed term totals of a checklist', async () => {
  answer(contract('checklist-BSCS-ST-123'));
  const result = await getChecklist('BSCS-ST', '123');
  expect(result.found && [result.value.programName, result.value.termTotals[1]]).toEqual([
    'Bachelor of Science in Computer Science Major in Software Technology',
    { year: 1, term: 2, academicYear: '2023-2024', academicUnits: 17, nonAcademicUnits: 3 },
  ]);
});
