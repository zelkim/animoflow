import { z } from 'zod';
import { Checklist, getChecklist, getPrograms, type ApiChecklist, type Found, type Program } from './animoapi';

/** Our server only adds to animoAPI. When it is slow or down, the page goes on without it. */
const PATIENCE = 2500;
export type Flowchart = ApiChecklist & {
  /** Sent in by a student and approved by a reviewer, instead of read from a checklist by animoAPI. */
  submitted: boolean;
};
const Published = z.object({ items: z.array(z.object({ program: z.string(), programName: z.string(), college: z.string(), batchId: z.string() })) });

async function published<T>(query: string, schema: z.ZodType<T>): Promise<T | null> {
  const controller = new AbortController();
  const answer = fetch(`/api/published${query}`, { signal: controller.signal })
    .then(async (r) => (r.ok ? (schema.safeParse(await r.json()).data ?? null) : null))
    .catch(() => null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), PATIENCE);
  });
  const first = await Promise.race([answer, late]);
  clearTimeout(timer);
  controller.abort();
  return first;
}

/** The approved submission if there is one, otherwise the checklist from animoAPI. */
export async function getFlowchart(program: string, id: string, signal?: AbortSignal): Promise<Found<Flowchart>> {
  const official = getChecklist(program, id, signal);
  official.catch(() => {}); // handled below, if it is needed
  const own = await published(`?program=${encodeURIComponent(program)}&id=${encodeURIComponent(id)}`, Checklist);
  if (own) return { found: true, value: { ...own, submitted: true } };
  const answer = await official;
  return answer.found ? { found: true, value: { ...answer.value, submitted: false } } : answer;
}

/** Every program animoAPI has, and the ones that only exist as approved submissions. */
export async function getAllPrograms(signal?: AbortSignal): Promise<Program[]> {
  const [programs, own] = await Promise.all([getPrograms(signal), published('', Published)]);
  const all = new Map(programs.map((p) => [p.program.toLowerCase(), p]));
  for (const { program, programName, college, batchId } of own?.items ?? []) {
    const known = all.get(program.toLowerCase()) ?? { program, name: programName, shortName: programName, college, batchIds: [] };
    all.set(program.toLowerCase(), { ...known, batchIds: [...new Set([...known.batchIds, batchId])].sort() });
  }
  return [...all.values()];
}

export type ClosestFlowchart = Flowchart & {
  /** The ID number that was asked for, when this is the flowchart of another one. */
  standsInFor: string | null;
};
export async function getClosestFlowchart(program: string, id: string, signal?: AbortSignal): Promise<Found<ClosestFlowchart>> {
  const own = await getFlowchart(program, id, signal);
  return own.found ? { found: true, value: { ...own.value, standsInFor: null } } : own;
}
