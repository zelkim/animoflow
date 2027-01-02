import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { BOX as SCREEN_BOX, layout } from '../src/flowchart/engine';
import type { Checklist, Course, Scene } from '../src/flowchart/engine';

type Row = [string, string, string[], number | null, string[], string[], string, Course['unitType'], string[]];
interface Packed {
  rows: Row[];
  checklists: { program: string; batchId: string; rows: number[]; terms: number[] }[];
}

/** Every checklist animoAPI has, unpacked from its own data file. Refresh it with `pnpm contracts`. */
export function allChecklists(): Checklist[] {
  const data: Packed = JSON.parse(gunzipSync(readFileSync(new URL('./contracts/all-checklists.json.gz', import.meta.url))).toString());
  return data.checklists.map((c) => ({
    program: c.program,
    batchId: c.batchId,
    courses: c.rows.map((n, i): Course => {
      const [code, title, pre, units, softPre, coreq, preNotes, unitType, sharesUnitsWith] = data.rows[n] as Row;
      const terms = (String(c.terms[i]).match(/[1-9]{2}/g) ?? []).map((t) => ({ year: Number(t[0]), term: Number(t[1]) }));
      return { code, title, pre, units, softPre, coreq, preNotes, unitType, sharesUnitsWith, terms };
    }),
  }));
}

/** A final course can have 17 prerequisites. This is what 36 pixels of height leave for each. */
const CLOSEST = 1.5;

/** How much an eye has to follow: arrows that run straight, and the corners and climbs of the rest. */
export function effort(charts: Checklist[]) {
  const total = { straight: 0, corners: 0, climb: 0 };
  for (const { lines } of charts.map((c) => layout(c)))
    for (const { points } of lines) {
      if (points.length === 2) total.straight++;
      total.corners += points.length - 2;
      points.slice(1).forEach((q, i) => (total.climb += Math.abs(q.y - (points[i]?.y ?? q.y))));
    }
  return total;
}

/** What is wrong with a finished chart, one line per problem. */
export function problems(c: Checklist, s: Scene, BOX = SCREEN_BOX, closest = CLOSEST): string[] {
  const out: string[] = [];
  const at = (id: string) => s.boxes.find((b) => b.id === id);

  const printed = c.courses.flatMap((x) => x.terms.map((t) => `${x.code}@${t.year}-${t.term}`)).sort();
  const drawn = s.boxes.map((b) => `${b.code}@${s.columns[b.column]?.year}-${s.columns[b.column]?.term}`).sort();
  if (printed.join() !== drawn.join()) out.push('a course is not in its printed term');
  for (const b of s.boxes) {
    const column = s.columns[b.column];
    if (!column || b.x < column.x || b.x + BOX.width > column.x + column.width) out.push(`${b.id} is outside its column`);
  }
  s.boxes.forEach((a, i) => {
    for (const b of s.boxes.slice(i + 1))
      if (Math.abs(a.x - b.x) < BOX.width && Math.abs(a.y - b.y) < BOX.height) out.push(`${a.id} overlaps ${b.id}`);
  });

  const segments = s.lines.flatMap((l) => l.points.slice(1).map((q, i) => ({ from: l.from, id: l.id, p: l.points[i] ?? q, q })));
  for (const { id, p, q } of segments) {
    if (p.x !== q.x && p.y !== q.y) out.push(`${id} is not at a right angle`);
    for (const b of s.boxes)
      if (Math.min(p.x, q.x) < b.x + BOX.width && Math.max(p.x, q.x) > b.x && Math.min(p.y, q.y) < b.y + BOX.height && Math.max(p.y, q.y) > b.y)
        out.push(`${id} runs through ${b.id}`);
  }
  // Two arrows from different courses may cross, but never share a stretch: you could not tell them apart.
  const lanes = new Map<string, { from: string; id: string; a: number; z: number }[]>();
  for (const { from, id, p, q } of segments) {
    const key = p.x === q.x ? `x${p.x}` : `y${p.y}`;
    const [a, z] = p.x === q.x ? [Math.min(p.y, q.y), Math.max(p.y, q.y)] : [Math.min(p.x, q.x), Math.max(p.x, q.x)];
    const lane = lanes.get(key) ?? [];
    for (const o of lane) if (o.from !== from && Math.min(o.z, z) - Math.max(o.a, a) > 0.5) out.push(`${id} runs on top of ${o.id}`);
    lane.push({ from, id, a, z });
    lanes.set(key, lane);
  }
  // Side by side is fine, but not so close that two arrows look like one.
  for (const [i, u] of segments.entries())
    for (const w of segments.slice(i + 1)) {
      if (u.from === w.from) continue;
      for (const [along, across] of [['x', 'y'], ['y', 'x']] as const) {
        if (u.p[across] !== u.q[across] || w.p[across] !== w.q[across]) continue;
        const shared = Math.min(Math.max(u.p[along], u.q[along]), Math.max(w.p[along], w.q[along])) - Math.max(Math.min(u.p[along], u.q[along]), Math.min(w.p[along], w.q[along]));
        const gap = Math.abs(u.p[across] - w.p[across]);
        if (shared > 0.5 && gap > 0 && gap < closest) out.push(`${u.id} and ${w.id} are ${gap.toFixed(1)} px apart`);
      }
    }
  for (const l of s.lines) {
    const [a, b, first, last] = [at(l.from), at(l.to), l.points[0], l.points.at(-1)];
    if (!a || !b || first?.x !== a.x + BOX.width || (last?.x !== b.x && last?.x !== b.x + BOX.width) || last.y < b.y || last.y > b.y + BOX.height) out.push(`${l.id} does not connect its boxes`);
  }
  return out;
}

/** Lays out one share of all checklists and lists every problem, with the program it is in. */
export function sweep(share: number, of: number) {
  const mine = allChecklists().filter((_, i) => i % of === share);
  const found = mine.flatMap((c) => problems(c, layout(c)).map((p) => `${c.program} ${c.batchId}: ${p}`));
  return { count: mine.length, found };
}
