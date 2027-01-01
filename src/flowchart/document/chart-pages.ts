import { PAPER_BOX, type PlacedBox, type PlacedColumn, type Point, type Scene } from '../engine';
import { formatTotal, formatUnits } from '@/shared/format';
import type { PaperColor } from './palette';
import { BOTTOM, LEGEND, MARGIN, Sheet, TOP } from './sheet';
import { clamp, wrap } from './text';
import { SMALLEST, type Paper } from './types';
import { widthOf } from './widths';

// Before scaling. CODE shrinks to SMALL before it takes a second line.
const CODE = 13.5;
const SMALL = 12;
const ONE_LINE = 10;
const UNITS_WIDTH = 24;
const LEAST_SCALE = SMALLEST / SMALL;
const MOST_SCALE = 0.9;
/** Free height goes between the rows, up to this many times what they need. */
const MOST_STRETCH = 2.5;
// Not scaled.
const YEAR_BAND = 14;
const TERM_BAND = 13;
const TOTALS = 14;

export const printedTotal = (units: number, nonAcademicUnits: number) => formatTotal(units, nonAcademicUnits).replace(/ units?$/, '');

type Year = PlacedColumn[];
const span = (years: Year[]) => {
  const all = years.flat();
  return { from: all[0]?.x ?? 0, to: (all.at(-1)?.x ?? 0) + (all.at(-1)?.width ?? 0) };
};
const spanWidth = (years: Year[]) => span(years).to - span(years).from;

/** Shares years over pages so that the widest page is as narrow as possible. */
function share(years: Year[], pages: number): Year[][] {
  if (pages <= 1 || years.length <= 1) return [years];
  let best: Year[][] = [years];
  let least = Number.POSITIVE_INFINITY;
  for (let first = 1; first <= years.length - pages + 1; first++) {
    const split = [years.slice(0, first), ...share(years.slice(first), pages - 1)];
    const widest = Math.max(...split.map(spanWidth));
    if (widest < least) [best, least] = [split, widest];
  }
  return best;
}

/** The parts of a line between two heights of the page, so an arrow to another page stops at the edge. */
function between(points: Point[], from: number, to: number): Point[][] {
  const runs: Point[][] = [];
  let run: Point[] = [];
  const end = () => {
    if (run.length > 1) runs.push(run);
    run = [];
  };
  points.slice(1).forEach((q, i) => {
    const p = points[i] ?? q;
    if (Math.max(p.x, q.x) < from || Math.min(p.x, q.x) > to) return end();
    const inside = (o: Point) => ({ x: Math.min(to, Math.max(from, o.x)), y: o.y });
    const [a, z] = [inside(p), inside(q)];
    if (a.x !== p.x) end();
    if (!run.length) run.push(a);
    run.push(z);
    if (z.x !== q.x) end();
  });
  end();
  return runs;
}

/** The flowchart, on as few pages as keep it readable. */
export function chartPages(scene: Scene, paper: Paper, colors: Record<string, PaperColor>): Sheet[] {
  if (!scene.boxes.length) return [];
  const years = [...Map.groupBy(scene.columns, (c) => c.year).values()];
  const { width, height } = new Sheet(paper);
  const room = { width: width - 2 * MARGIN, height: height - TOP - BOTTOM - YEAR_BAND - TERM_BAND - TOTALS };
  let parts = [years];
  const scaleOf = (split: Year[][]) => Math.min(MOST_SCALE, room.height / scene.height, room.width / Math.max(...split.map(spanWidth)));
  while (scaleOf(parts) < LEAST_SCALE && parts.length < years.length) parts = share(years, parts.length + 1);
  const scale = scaleOf(parts);
  return parts.map((part) => chartPage(scene, part, scale, paper, colors, parts.length > 1));
}

function chartPage(scene: Scene, years: Year[], scale: number, paper: Paper, colors: Record<string, PaperColor>, split: boolean): Sheet {
  const sheet = new Sheet(paper);
  const { from, to } = span(years);
  const left = (sheet.width - (to - from) * scale) / 2;
  const top = TOP + YEAR_BAND + TERM_BAND;
  const X = (x: number) => left + (x - from) * scale;
  // Boxes keep their height. Only the room between rows grows, so an arrow still meets its box at the same spot.
  const boxes = scene.rows.length * PAPER_BOX.height;
  const free = sheet.height - BOTTOM - TOTALS - top;
  const stretch = Math.max(1, Math.min(MOST_STRETCH, (free / scale - boxes) / (scene.height - boxes)));
  const Y = (y: number) => {
    const inBoxes = scene.rows.reduce((sum, r) => sum + Math.min(PAPER_BOX.height, Math.max(0, y - r)), 0);
    return top + (inBoxes + (y - inBoxes) * stretch) * scale;
  };
  const bottom = Y(scene.height);

  years.flat().forEach((c, i) => {
    const [x, w] = [X(c.x), c.width * scale];
    if (i % 2 === 0) sheet.box(x, TOP + YEAR_BAND, w, bottom + TOTALS - TOP - YEAR_BAND, { fill: 'stripe' });
    sheet.text(`Term ${c.term}`, x + w / 2, TOP + YEAR_BAND + 9, { color: 'muted', align: 'center' });
    if (c.count) sheet.text(printedTotal(c.units, c.nonAcademicUnits), x + w / 2, bottom + 10, { bold: true, align: 'center' });
  });
  for (const year of years) {
    const { from: a, to: z } = span([year]);
    sheet.box(X(a) + 0.5, TOP, (z - a) * scale - 1, YEAR_BAND - 1, { fill: 'band' });
    const name = `Year ${year[0]?.year}`;
    const full = year[0]?.academicYear ? `${name}, ${year[0].academicYear}` : name;
    sheet.text(widthOf(full, 7.5, true) < (z - a) * scale - 6 ? full : name, X((a + z) / 2), TOP + 9.5, { size: 7.5, bold: true, align: 'center' });
  }
  sheet.line([{ x: X(from), y: bottom }, { x: X(to), y: bottom }], 0.5, 'rule');

  const head = 6.5 * scale;
  for (const { points, kind } of scene.lines)
    for (const run of between(points, from, to)) {
      const line = run.map((p) => ({ x: X(p.x), y: Y(p.y) }));
      const [tip, before] = [line.at(-1), line.at(-2)];
      if (tip && before && run.at(-1)?.x === points.at(-1)?.x && run.at(-1)?.y === points.at(-1)?.y) {
        const rightward = tip.x > before.x;
        sheet.head(tip.x, tip.y, head, rightward);
        line[line.length - 1] = { x: tip.x + (rightward ? -head : head) * 0.8, y: tip.y };
      }
      sheet.line(line, 0.6, 'wire', kind === 'soft');
    }
  const shown = new Set(years.flat().map((c) => scene.columns.indexOf(c)));
  for (const box of scene.boxes) if (shown.has(box.column)) courseBox(sheet, box, X(box.x), Y(box.y), scale, colors[box.key]);

  legend(sheet, scene, split);
  return sheet;
}

/** Small enough to break a code after a slash or a space, not in the middle of a part. */
function twoLineSize(code: string, room: number, size: number): number {
  const parts = code.split(/(?<=[ /])/);
  const whole = (at: number) => wrap(code, room, at, true).length <= 2 && parts.every((part) => widthOf(part.trimEnd(), at, true) <= room);
  return [1, 0.95, 0.9, 0.85, 0.8].map((share) => size * share).find((at) => at >= SMALLEST && whole(at)) ?? size;
}

function courseBox(sheet: Sheet, { code, course }: PlacedBox, x: number, y: number, scale: number, color: PaperColor | undefined) {
  const [w, h] = [PAPER_BOX.width * scale, PAPER_BOX.height * scale];
  sheet.box(x, y, w, h, { fill: color ? `tint-${color}` : 'paper', stroke: 'ink', radius: 2 * scale });
  const hasUnits = course.units !== null;
  const cell = hasUnits ? UNITS_WIDTH * scale : 0;
  if (hasUnits) {
    sheet.line([{ x: x + w - cell, y }, { x: x + w - cell, y: y + h }], 0.4, 'ink');
    sheet.text(formatUnits(course.units, course.unitType === 'non-academic'), x + w - cell / 2, y + h / 2 + 0.36 * SMALL * scale, { size: SMALL * scale, align: 'center' });
  }
  const room = w - cell - 5.5 * scale;
  const full = CODE * scale;
  const fitting = Math.min(full, (full * room) / widthOf(code, full, true)) * 0.999;
  // One line as long as it can be read, so that no letter drops to a second line on its own.
  const oneLine = fitting >= Math.max(SMALLEST, ONE_LINE * scale);
  const size = oneLine ? fitting : twoLineSize(code, room, SMALL * scale);
  const lines = oneLine ? [code] : clamp(wrap(code, room, size, true), 2, room, size, true);
  lines.forEach((line, i) => sheet.text(line, x + 3.5 * scale, y + h / 2 + 0.36 * size + (i - (lines.length - 1) / 2) * size * 1.05, { size, bold: true }));
}

function legend(sheet: Sheet, scene: Scene, split: boolean) {
  const y = sheet.height - LEGEND;
  let x = MARGIN;
  const say = (text: string) => {
    sheet.text(text, x, y, { color: 'muted' });
    x += widthOf(text, 7, false) + 18;
  };
  for (const [kind, words] of [['hard', 'Pass it first'], ['soft', 'Take it first, passing is not needed']] as const) {
    if (!scene.lines.some((l) => l.kind === kind)) continue;
    sheet.line([{ x, y: y - 2.5 }, { x: x + 18, y: y - 2.5 }], 0.6, 'wire', kind === 'soft');
    sheet.head(x + 22, y - 2.5, 4.5, true);
    x += 27;
    say(words);
  }
  if (scene.boxes.some((b) => b.course.unitType === 'non-academic')) say('(3) Non-academic units');
  if (split) say('Arrows that end at the edge continue on another page');
}
