import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { ApiError, getChecklist, getCourse, getPrograms } from './animoapi';

const now = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts/course-CCPROG2.json'), 'utf8'));
/** The same answer from before animoAPI had units and requiredBy. */
const before = Object.fromEntries(Object.entries(now).filter(([key]) => key !== 'units' && key !== 'requiredBy'));
/** What the browser kept, and what animoAPI says when that copy is skipped. null: no connection. */
function answers(kept: unknown, fresh: [unknown, number] | null) {
  const asked: (string | undefined)[] = [];
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
    asked.push(init?.cache);
    if (init?.cache !== 'reload') return new Response(JSON.stringify(kept));
    if (!fresh) throw new TypeError('Failed to fetch');
    return new Response(JSON.stringify(fresh[0]), { status: fresh[1] });
  });
  return asked;
}
const fault = (p: Promise<unknown>) => p.then(() => 'none', (e: unknown) => (e instanceof ApiError ? e.fault : 'not an ApiError'));
afterEach(() => void vi.unstubAllGlobals());

it('[R1] an answer the browser kept from before an update is asked for again, past the kept copy', async () => {
  const asked = answers(before, [now, 200]);
  const found = await getCourse('CCPROG2');
  expect([found.found && found.value.units, asked]).toEqual([3, [undefined, 'reload']]);
});
it('[B2] an answer that is still wrong is an error, after asking once more and not again', async () => {
  const asked = answers(before, [before, 200]);
  expect([await fault(getCourse('CCPROG2')), asked.length]).toEqual(['source', 2]);
});
it('[B3] when asking again fails, the error says why', async () => {
  answers(before, null);
  expect(await fault(getCourse('CCPROG2'))).toBe('network');
  answers(before, [{}, 429]);
  expect(await fault(getCourse('CCPROG2'))).toBe('busy');
});
it('[B4] programs and checklists recover the same way', async () => {
  const contract = (name: string) => JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8'));
  answers({ items: [{}] }, [contract('programs'), 200]);
  expect(await getPrograms()).toHaveLength(252);
  answers({}, [contract('checklist-BSA-123'), 200]);
  expect((await getChecklist('BSA', '123')).found).toBe(true);
});
it('[I1] a good answer is used as it is, without asking again', async () => {
  const asked = answers(now, null);
  await getCourse('CCPROG2');
  expect(asked).toEqual([undefined]);
});
