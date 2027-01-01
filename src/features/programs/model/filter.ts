import type { Program } from '@/shared/animoapi';
import { collegeName } from '@/shared/colleges';
import { flowchartPath } from '@/shared/navigation';

export interface Item {
  program: string;
  name: string;
  ids: string;
  href: string;
}
export interface Group {
  college: string;
  title: string;
  programs: Item[];
}

/** Every ID number any program has, newest first. */
export const allIds = (programs: Program[]) => [...new Set(programs.flatMap((p) => p.batchIds))].sort((a, b) => Number(b) - Number(a));

const bare = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Programs matching a search, by code or by words of the name and an ID number ('' for any), grouped by college. */
export function filterPrograms(programs: Program[], query: string, id: string): Group[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = programs.filter((p) => (bare(p.program).includes(bare(query)) || words.every((w) => p.name.toLowerCase().includes(w))) && (!id || p.batchIds.includes(id)));
  const colleges = [...new Set(matches.map((p) => p.college))].sort();
  return colleges.map((college) => ({
    college,
    title: collegeName(college),
    programs: matches
      .filter((p) => p.college === college)
      .map((p) => ({ program: p.program, name: p.shortName, ids: `ID ${ranges(p.batchIds)}`, href: flowchartPath(p.program, id || (allIds([p])[0] ?? '')) })),
  }));
}

/** 119, 120, 121, 123 → "119–121, 123" */
function ranges(ids: string[]) {
  const runs: number[][] = [];
  for (const n of ids.map(Number).sort((a, b) => a - b)) {
    const run = runs.at(-1);
    if (run && run.at(-1) === n - 1) run.push(n);
    else runs.push([n]);
  }
  return runs.map((run) => (run.length > 1 ? `${run[0]}–${run.at(-1)}` : `${run[0]}`)).join(', ');
}

/** One first degree that can be combined with several second ones. */
export interface Combination {
  first: string;
  seconds: { code: string; item: Item }[];
}
export interface College {
  title: string;
  count: number;
  single: Item[];
  combined: Combination[];
  /** The second degrees, such as ADV for Advertising Management. */
  legend: { code: string; name: string }[];
}
export const searchPrograms = (_programs: Program[], _query: string, _id: string): Item[] => [];
export const browse = (_programs: Program[], _id: string): College[] => [];
