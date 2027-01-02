import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { getClosestFlowchart } from './flowcharts';

const contract = (name: string) => readFileSync(path.resolve(import.meta.dirname, '../../tests/contracts', `${name}.json`), 'utf8');
/** Today's program list, as if nobody had the BSA flowchart of ID 124 yet. */
const without124 = JSON.stringify({ items: JSON.parse(contract('programs')).items.map((p: { program: string; batchIds: string[] }) => (p.program === 'BSA' ? { ...p, batchIds: p.batchIds.filter((id) => id !== '124') } : p)) });
function answer(programs: [string, number] = [without124, 200]) {
  const asked: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    if (url.startsWith('/api/')) return new Response('{}', { status: 404 });
    const at = new URL(url).pathname;
    asked.push(at);
    const [body, status] = at === '/v1/programs' ? programs : at === '/v1/checklists/BSA/123' ? [contract('checklist-BSA-123'), 200] as const : [contract('not-found'), 404] as const;
    return new Response(body, { status });
  });
  return asked;
}
afterEach(() => void vi.unstubAllGlobals());

it('[B1] a missing ID gets the flowchart of the closest one, and says which it stands in for', async () => {
  answer();
  const found = await getClosestFlowchart('BSA', '124');
  expect(found.found && [found.value.batchId, found.value.standsInFor]).toEqual(['123', '124']);
});
it('[B2] an ID with a flowchart gets its own, without asking for the program list', async () => {
  const asked = answer();
  const found = await getClosestFlowchart('BSA', '123');
  expect(found.found && [found.value.batchId, found.value.standsInFor]).toEqual(['123', null]);
  expect(asked).toEqual(['/v1/checklists/BSA/123']);
});
it('[B3] with nothing close enough, or no program list, the answer is still that there is none', async () => {
  answer();
  expect((await getClosestFlowchart('BSA', '99')).found).toBe(false);
  answer(['down', 500]);
  expect((await getClosestFlowchart('BSA', '124')).found).toBe(false);
});
