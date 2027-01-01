import { SCREEN, type Sizes } from './size';
import type { Box, Flowchart, Line, Link, Point, Scene } from './types';

/*
  Arrows run in two kinds of free space: gutters between columns and channels between rows.
  Each course that arrows come from is a "net". Inside a gutter or channel, a net gets its own lane,
  so arrows of different courses can cross but never lie on top of each other. Arrows of the same
  course share a lane and look like one line that branches, as on the printed charts.
*/
/** Positions along a gutter or channel as whole numbers: rows are odd, the channels around them even. */
const rowAt = (row: number) => 2 * row + 1;
const channelAt = (channel: number) => 2 * channel;

/** Gives every net a lane so that nets whose stretches touch are in different lanes. */
class Lanes {
  private stretches = new Map<string, [number, number]>();
  private lanes = new Map<string, number>();
  count = 0;

  add(net: string, ...at: number[]) {
    const [a, z] = this.stretches.get(net) ?? [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
    this.stretches.set(net, [Math.min(a, ...at), Math.max(z, ...at)]);
  }
  settle() {
    const ends: number[] = [];
    for (const [net, [a, z]] of [...this.stretches].sort(([, p], [, q]) => p[0] - q[0] || p[1] - q[1])) {
      const free = ends.findIndex((end) => end < a);
      const lane = free < 0 ? ends.length : free;
      ends[lane] = z;
      this.lanes.set(net, lane);
    }
    this.count = ends.length;
  }
  of(net: string) {
    return this.lanes.get(net) ?? 0;
  }
}

interface Plan {
  link: Link;
  from: Box;
  to: Box;
  /** `straight` along a row. `out` along the source's row, then down. `in` down, then along the target's row. */
  shape: 'straight' | 'out' | 'in' | 'channel' | 'side';
  channel: number;
}

export function route(chart: Flowchart, rows: Map<string, number>, spareRows = 0, sizes: Sizes = SCREEN): Scene {
  const { box: BOX, header: HEADER, margin: MARGIN, lane: LANE, gutter: GUTTER, channel: CHANNEL, clear: CLEAR, port: PORT } = sizes;
  const PORT_RANGE = BOX.height / 2 - 2; // how far from the middle an arrow may enter a box
  const { columns, boxes, links, options, incomplete } = chart;
  const row = (b: Box) => rows.get(b.id) ?? 0;
  const rowCount = Math.max(0, ...boxes.map(row)) + 1 + spareRows;
  const byId = new Map(boxes.map((b) => [b.id, b]));
  const filled = new Set(boxes.map((b) => `${b.column}:${row(b)}`));
  const clear = (r: number, a: number, z: number) => {
    for (let c = a; c <= z; c++) if (filled.has(`${c}:${r}`)) return false;
    return true;
  };

  // Gutter g is to the right of column g. Gutter -1 is the left margin.
  const gutters = Array.from({ length: columns.length + 1 }, () => new Lanes());
  const gutter = (g: number) => gutters[g + 1] as Lanes;
  const channels = Array.from({ length: rowCount + 1 }, () => new Lanes());
  const channelLoad = new Array<number>(rowCount + 1).fill(0);

  const plans = links.flatMap((link): Plan[] => {
    const from = byId.get(link.from);
    const to = byId.get(link.to);
    if (!from || !to) return [];
    const [a, z, r, s] = [from.column, to.column, row(from), row(to)];
    const plan = (shape: Plan['shape'], channel = 0) => [{ link, from, to, shape, channel }];
    if (a === z) return plan('side');
    if (a < z) {
      if (r === s && clear(r, a + 1, z - 1)) return plan('straight');
      if (r !== s && clear(r, a + 1, z - 1)) return plan('out');
      if (r !== s && clear(s, a + 1, z - 1)) return plan('in');
    }
    // The channel with the shortest way up and down, avoiding busy ones.
    let best = 0;
    let least = Number.POSITIVE_INFINITY;
    for (let k = 0; k <= rowCount; k++) {
      const way = Math.abs(channelAt(k) - rowAt(r)) + Math.abs(channelAt(k) - rowAt(s)) + (channelLoad[k] ?? 0) * 0.3;
      if (way < least) [best, least] = [k, way];
    }
    channelLoad[best] = (channelLoad[best] ?? 0) + 1;
    return plan('channel', best);
  });

  // Who passes through where.
  const leaves = new Set(plans.map((p) => p.from.id));
  const middle = new Set<string>(); // "gutter:row" where a line already runs along the middle of the row
  for (const b of boxes) if (leaves.has(b.id)) middle.add(`${b.column}:${row(b)}`);
  for (const { from, to, shape, channel } of plans) {
    const [net, a, z, r, s] = [from.id, from.column, to.column, row(from), row(to)];
    if (shape === 'straight' || shape === 'out') for (let g = a; g < z; g++) middle.add(`${g}:${r}`);
    if (shape === 'out') gutter(z - 1).add(net, rowAt(r), rowAt(s));
    if (shape === 'in' || shape === 'side') gutter(a).add(net, rowAt(r), rowAt(s));
    if (shape === 'channel') {
      gutter(a).add(net, rowAt(r), channelAt(channel));
      gutter(z - 1).add(net, channelAt(channel), rowAt(s));
      (channels[channel] as Lanes).add(net, a, z - 1);
    }
  }
  for (const lanes of [...gutters, ...channels]) lanes.settle();

  // Where each net enters each box: spread around the middle, from above on top.
  const ports = new Map<string, number>();
  const comesFrom = (p: Plan) => (p.shape === 'channel' ? channelAt(p.channel) : rowAt(row(p.from)));
  const entering = (b: Box) => plans.filter((p) => p.to === b).sort((p, q) => comesFrom(p) - comesFrom(q));
  for (const b of boxes) {
    const left = entering(b).filter((p) => p.shape !== 'side' && p.shape !== 'straight');
    const above = left.filter((p) => comesFrom(p) < rowAt(row(b)));
    const below = left.filter((p) => comesFrom(p) >= rowAt(row(b)));
    // A lone line may use the middle only if nothing else does, in any gutter it crosses on this row.
    const starts = left.map((p) => (p.shape === 'in' ? p.from.column : b.column - 1));
    const crossed = Array.from({ length: b.column - Math.min(b.column - 1, ...starts) }, (_, i) => b.column - 1 - i);
    const busy = crossed.some((g) => middle.has(`${g}:${row(b)}`));
    const step = Math.min(PORT, PORT_RANGE / Math.max(above.length, below.length, 1));
    if (left.length === 1 && !busy) ports.set(left[0]?.link.id ?? '', 0);
    else if (step >= PORT / 2) {
      above.forEach((p, i) => ports.set(p.link.id, -(above.length - i) * step));
      below.forEach((p, i) => ports.set(p.link.id, (i + 1) * step));
    } else {
      // Too many from one side: use the whole height, and leave the middle slot to the line that runs there.
      const slots = left.length + (left.length % 2 ? 2 : 1);
      const middleSlot = (slots - 1) / 2;
      left.forEach((p, i) => ports.set(p.link.id, ((i < middleSlot ? i : i + 1) - middleSlot) * ((2 * PORT_RANGE) / (slots - 1))));
    }
  }
  // Lines that come back into the right side share the gutter with lines into the next column.
  // Each takes the free height closest to the middle, on the side it comes from.
  for (const b of boxes) {
    const next = boxes.filter((o) => o.column === b.column + 1 && row(o) === row(b)).flatMap(entering);
    const used = [0, ...next.map((p) => ports.get(p.link.id) ?? 0)];
    for (const p of entering(b).filter((q) => q.shape === 'side')) {
      const side = comesFrom(p) < rowAt(row(b)) ? -1 : 1;
      const heights = Array.from({ length: PORT_RANGE * 2 }, (_, i) => (side * (i + 1)) / 2);
      const clearance = (at: number) => Math.min(...used.map((u) => Math.abs(u - at)));
      const at = heights.find((h) => clearance(h) >= PORT / 2) ?? heights.toSorted((x, y) => clearance(y) - clearance(x))[0] ?? 0;
      used.push(at);
      ports.set(p.link.id, at);
    }
  }

  // From lanes to pixels.
  const gutterWidth = gutters.map((l, i) => Math.max(i === 0 ? MARGIN : GUTTER, 2 * CLEAR + l.count * LANE));
  const columnX: number[] = [];
  let x = gutterWidth[0] ?? MARGIN;
  columns.forEach((_, c) => {
    columnX.push(x);
    x += BOX.width + (gutterWidth[c + 1] ?? GUTTER);
  });
  const channelHeight = channels.map((l) => CHANNEL + l.count * LANE);
  const rowY: number[] = [];
  let y = HEADER;
  for (let r = 0; r < rowCount; r++) {
    y += channelHeight[r] ?? CHANNEL;
    rowY.push(y);
    y += BOX.height;
  }
  const height = boxes.length ? y + (channelHeight[rowCount] ?? CHANNEL) : 0;
  const laneX = (g: number, net: string) => {
    const left = g < 0 ? 0 : (columnX[g] ?? 0) + BOX.width;
    const spare = (gutterWidth[g + 1] ?? 0) - gutter(g).count * LANE;
    return left + spare / 2 + (gutter(g).of(net) + 0.5) * LANE;
  };
  const laneY = (k: number, net: string) => (k === 0 ? HEADER : (rowY[k - 1] ?? 0) + BOX.height) + CHANNEL / 2 + ((channels[k] as Lanes).of(net) + 0.5) * LANE;

  const lines = plans.map(({ link, from, to, shape, channel }): Line => {
    const net = from.id;
    const start = { x: (columnX[from.column] ?? 0) + BOX.width, y: (rowY[row(from)] ?? 0) + BOX.height / 2 };
    const end = {
      x: (columnX[to.column] ?? 0) + (shape === 'side' ? BOX.width : 0),
      y: (rowY[row(to)] ?? 0) + BOX.height / 2 + (ports.get(link.id) ?? 0),
    };
    const down = (at: number, a: number, z: number): Point[] => [{ x: at, y: a }, { x: at, y: z }];
    const inside =
      shape === 'straight' ? []
      : shape === 'out' ? down(laneX(to.column - 1, net), start.y, end.y)
      : shape === 'channel' ? [...down(laneX(from.column, net), start.y, laneY(channel, net)), ...down(laneX(to.column - 1, net), laneY(channel, net), end.y)]
      : down(laneX(from.column, net), start.y, end.y);
    return { ...link, points: tidy([start, ...inside, end]) };
  });

  return {
    width: boxes.length ? x : 0,
    height,
    columns: columns.map((c, i) => {
      const left = (columnX[i] ?? 0) - (gutterWidth[i] ?? 0) / 2;
      const right = (columnX[i] ?? 0) + BOX.width + (gutterWidth[i + 1] ?? 0) / 2;
      return { ...c, x: left, width: right - left };
    }),
    boxes: boxes.map((b) => ({ ...b, row: row(b), x: columnX[b.column] ?? 0, y: rowY[row(b)] ?? 0 })),
    lines,
    rows: rowY,
    options,
    incomplete,
  };
}

/** Drops points that do not change the line: repeats, and points in the middle of a straight stretch. */
function tidy(points: Point[]) {
  return points.filter((p, i) => {
    const [a, z] = [points[i - 1], points[i + 1]];
    if (a && a.x === p.x && a.y === p.y) return false;
    return !(a && z && ((a.x === p.x && p.x === z.x) || (a.y === p.y && p.y === z.y)));
  });
}
