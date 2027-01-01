import { shiftYear } from './normalize';
import { addUp } from './units';
import type { Box, Column, Flowchart, Moves } from './types';

const TERMS_PER_YEAR = 3;

/**
 * Puts moved courses where someone wants them, on top of the official chart. Nothing else moves,
 * so a version keeps its shape when one course changes place.
 */
export function rearrange(chart: Flowchart, rows: Map<string, number>, moves: Moves, spareTerms: number): { chart: Flowchart; rows: Map<string, number> } {
  const first = chart.columns[0];
  if (!first) return { chart, rows };
  const columnOf = (t: { year: number; term: number }) => (t.year - first.year) * TERMS_PER_YEAR + t.term - first.term;

  const boxes = chart.boxes.map((box): Box => {
    const move = moves[box.key];
    const column = move ? columnOf(move) : -1;
    return column < 0 ? box : { ...box, column, moved: true };
  });

  // Moved courses take a free row last, so they never push an unmoved one away.
  const placed = new Map(rows);
  const taken = new Set(boxes.filter((b) => !b.moved).map((b) => `${b.column}:${rows.get(b.id)}`));
  for (const box of boxes) {
    if (!box.moved) continue;
    const row = nearestFree(moves[box.key]?.row ?? 0, (r) => !taken.has(`${box.column}:${r}`));
    taken.add(`${box.column}:${row}`);
    placed.set(box.id, row);
  }

  const changed = new Set(boxes.flatMap((b, i) => (b.column === chart.boxes[i]?.column ? [] : [b.column, chart.boxes[i]?.column])));
  const last = Math.max(chart.columns.length - 1 + spareTerms, ...boxes.map((b) => b.column));
  const columns = Array.from({ length: last + 1 }, (_, c): Column => {
    const ordinal = first.term - 1 + c;
    const year = first.year + Math.floor(ordinal / TERMS_PER_YEAR);
    const here = boxes.filter((b) => b.column === c);
    const official = chart.columns[c];
    return {
      year,
      term: (ordinal % TERMS_PER_YEAR) + 1,
      academicYear: first.academicYear && shiftYear(first.academicYear, year - first.year),
      // The printed totals hold until a course comes or goes.
      ...(official && !changed.has(c) ? { units: official.units, nonAcademicUnits: official.nonAcademicUnits } : addUp(here.map((b) => b.course))),
      count: here.length,
    };
  });

  const column = new Map(boxes.map((b) => [b.id, b.column]));
  const links = chart.links.map((l) => {
    const gap = (column.get(l.to) ?? 0) - (column.get(l.from) ?? 0);
    return { ...l, direction: gap > 0 ? ('forward' as const) : gap === 0 ? ('same' as const) : ('back' as const) };
  });
  return { chart: { ...chart, columns, boxes, links }, rows: placed };
}

/** The wanted row, or the closest one that is free, looking down before up. */
export function nearestFree(wanted: number, free: (row: number) => boolean) {
  for (let away = 0; ; away++) {
    if (free(wanted + away)) return wanted + away;
    if (wanted - away >= 0 && free(wanted - away)) return wanted - away;
  }
}
