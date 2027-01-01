import type { Box, Flowchart } from './types';

const SPARE_ROWS = 2;
const SWEEPS = 8;
/** What makes a chart hard to read, in rows of distance. */
const COST = { bend: 0.7, blocked: 1.6, drift: 0.02, loner: 0.25 };

/**
 * Picks a row for every box. Columns are fixed by the checklist, so this is the only freedom there is.
 * Goes over the columns left to right and back, each time giving a column its best rows for the
 * columns around it, and keeps the best chart it saw.
 */
export function place({ columns, boxes, links }: Flowchart): Map<string, number> {
  const inColumn = columns.map((_, c) => boxes.filter((b) => b.column === c));
  const rowCount = Math.max(0, ...inColumn.map((b) => b.length)) + SPARE_ROWS;
  const column = new Map(boxes.map((b) => [b.id, b.column]));
  const neighbors = new Map<string, string[]>(boxes.map((b) => [b.id, []]));
  for (const l of links) {
    if (l.direction === 'same') continue;
    neighbors.get(l.from)?.push(l.to);
    neighbors.get(l.to)?.push(l.from);
  }

  const rows = new Map<string, number>();
  /** Straight arrows that pass over column `c` in row `r`. A box there would bend them. */
  const passing = (c: number) => {
    const count = new Array<number>(rowCount).fill(0);
    for (const l of links) {
      const r = rows.get(l.from);
      if (r !== undefined && r === rows.get(l.to) && (column.get(l.from) ?? c) < c && (column.get(l.to) ?? c) > c) count[r] = (count[r] ?? 0) + 1;
    }
    return count;
  };
  const costOf = (box: Box, row: number, over: number[]) => {
    const near = neighbors.get(box.id) ?? [];
    // A course with no arrows goes to the bottom, out of the way.
    let cost = near.length ? row * COST.drift : (rowCount - row) * COST.loner;
    for (const id of near) {
      const other = rows.get(id);
      if (other === undefined) continue;
      const span = Math.abs((column.get(id) ?? 0) - box.column);
      cost += (Math.abs(other - row) + (other === row ? 0 : COST.bend)) / Math.sqrt(span);
    }
    return cost + (over[row] ?? 0) * COST.blocked;
  };
  const arrange = (c: number) => {
    const here = inColumn[c] ?? [];
    for (const b of here) rows.delete(b.id);
    const over = passing(c);
    const best = assign(here.map((b) => Array.from({ length: rowCount }, (_, r) => costOf(b, r, over))));
    here.forEach((b, i) => rows.set(b.id, best[i] ?? i));
    keepTogether(here, rows, rowCount);
  };
  const total = () => columns.reduce((sum, _, c) => {
    const over = passing(c);
    return sum + (inColumn[c] ?? []).reduce((s, b) => s + costOf(b, rows.get(b.id) ?? 0, over), 0);
  }, 0);

  let best = new Map<string, number>();
  let bestCost = Number.POSITIVE_INFINITY;
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    for (let i = 0; i < columns.length; i++) arrange(sweep % 2 ? columns.length - 1 - i : i);
    const cost = total();
    if (cost < bestCost) [best, bestCost] = [new Map(rows), cost];
  }
  for (const here of inColumn) {
    const loners = here.filter((b) => !neighbors.get(b.id)?.length && !here.some((o) => o.course.coreq.includes(b.code) || b.course.coreq.includes(o.code)));
    const free = loners.map((b) => best.get(b.id) ?? 0).sort((a, b) => a - b);
    loners.forEach((b, i) => best.set(b.id, free[i] ?? 0));
  }
  return best;
}

/** Moves co-requisites of the same term directly under each other, by swapping rows. */
function keepTogether(here: Box[], rows: Map<string, number>, rowCount: number) {
  const row = (b: Box) => rows.get(b.id) ?? 0;
  const done = new Set<Box>();
  for (const start of here.toSorted((a, b) => row(a) - row(b))) {
    if (done.has(start)) continue;
    const group = [start];
    for (const member of group)
      for (const other of here)
        if (!group.includes(other) && !done.has(other) && (member.course.coreq.includes(other.code) || other.course.coreq.includes(member.code))) group.push(other);
    if (group.length > 1) {
      // The closest run of rows that no finished group is using.
      const taken = new Set([...done].filter((b) => b.course.coreq.length || here.some((o) => o.course.coreq.includes(b.code))).map(row));
      const fits = (top: number) => group.every((_, i) => top + i < rowCount && !taken.has(top + i));
      const tops = Array.from({ length: rowCount }, (_, r) => r).filter(fits).sort((a, b) => Math.abs(a - row(start)) - Math.abs(b - row(start)));
      const top = tops[0];
      if (top !== undefined)
        group.forEach((member, i) => {
          const sitting = here.find((b) => b !== member && row(b) === top + i);
          if (sitting) rows.set(sitting.id, row(member));
          rows.set(member.id, top + i);
        });
    }
    for (const b of group) done.add(b);
  }
}

/** Gives each line of `costs` its own position so that the total is as low as possible (Hungarian method). */
export function assign(costs: number[][]): number[] {
  const n = costs.length;
  const m = costs[0]?.length ?? 0;
  const u = new Array<number>(n + 1).fill(0);
  const v = new Array<number>(m + 1).fill(0);
  const match = new Array<number>(m + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    const way = new Array<number>(m + 1).fill(0);
    const least = new Array<number>(m + 1).fill(Number.POSITIVE_INFINITY);
    const used = new Array<boolean>(m + 1).fill(false);
    match[0] = i;
    let j0 = 0;
    do {
      used[j0] = true;
      const i0 = match[j0] as number;
      let delta = Number.POSITIVE_INFINITY;
      let j1 = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cost = (costs[i0 - 1]?.[j - 1] ?? 0) - (u[i0] as number) - (v[j] as number);
        if (cost < (least[j] as number)) [least[j], way[j]] = [cost, j0];
        if ((least[j] as number) < delta) [delta, j1] = [least[j] as number, j];
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[match[j] as number] = (u[match[j] as number] as number) + delta;
          v[j] = (v[j] as number) - delta;
        } else least[j] = (least[j] as number) - delta;
      }
      j0 = j1;
    } while (match[j0] !== 0);
    do {
      const j1 = way[j0] as number;
      match[j0] = match[j1] as number;
      j0 = j1;
    } while (j0);
  }
  const out = new Array<number>(n).fill(0);
  for (let j = 1; j <= m; j++) if (match[j]) out[(match[j] as number) - 1] = j - 1;
  return out;
}
