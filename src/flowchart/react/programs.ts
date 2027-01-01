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

/** Programs matching a search (`path` is where they lead), by code or by words of the name and an ID number ('' for any), grouped by college. */
export function filterPrograms(programs: Program[], query: string, id: string, path = flowchartPath): Group[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = programs.filter((p) => (bare(p.program).includes(bare(query)) || words.every((w) => p.name.toLowerCase().includes(w))) && (!id || p.batchIds.includes(id)));
  const colleges = [...new Set(matches.map((p) => p.college))].sort();
  return colleges.map((college) => ({
    college,
    title: collegeName(college),
    programs: matches
      .filter((p) => p.college === college)
      .map((p) => ({ program: p.program, name: p.shortName, ids: `ID ${ranges(p.batchIds)}`, href: path(p.program, id || (allIds([p])[0] ?? '')) })),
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
  /** Its code, such as CCS. */
  college: string;
  title: string;
  count: number;
  single: Item[];
  combined: Combination[];
  /** The second degrees, such as ADV for Advertising Management. */
  legend: { code: string; name: string }[];
}

/** The programs matching a search, best first: the code itself, codes that start with it, other codes, names. */
export function searchPrograms(programs: Program[], query: string, id: string, path = flowchartPath): Item[] {
  const wanted = bare(query);
  const distance = ({ program }: Item) => {
    const at = bare(program).indexOf(wanted);
    if (at < 0) return 3;
    return at > 0 ? 2 : bare(program) === wanted ? 0 : 1;
  };
  return filterPrograms(programs, query, id, path)
    .flatMap((g) => g.programs)
    .sort((a, b) => distance(a) - distance(b) || a.program.localeCompare(b.program));
}

/** "Bachelor of Arts in Psychology and Bachelor of Science in Accountancy" → ["Psychology", "Accountancy"] */
const degrees = (name: string) => name.split(/ and (?=Bachelor )/).map((part) => part.replace(/^Bachelor of \w+ in /, ''));

/**
 * Every program by college. Two thirds of them are double degrees that pair 17 first degrees with the same
 * 8 second ones, so those become one row per first degree.
 */
export function browse(programs: Program[], id: string, path = flowchartPath): College[] {
  const names = new Map(programs.map((p) => [p.program, degrees(p.name)]));
  return filterPrograms(programs, '', id, path).map(({ college, title, programs: items }) => {
    const rows = new Map<string, Combination>();
    const legend = new Map<string, string>();
    const single: Item[] = [];
    for (const item of items) {
      const [first = '', second] = names.get(item.program) ?? [];
      const split = item.program.lastIndexOf('-');
      if (!second || split < 0) {
        single.push(item);
        continue;
      }
      const code = item.program.slice(split + 1);
      const row = rows.get(item.program.slice(0, split)) ?? { first, seconds: [] };
      row.seconds.push({ code, item });
      rows.set(item.program.slice(0, split), row);
      legend.set(code, second);
    }
    return { college, title, count: items.length, single, combined: [...rows.values()], legend: [...legend].map(([code, name]) => ({ code, name })) };
  });
}
