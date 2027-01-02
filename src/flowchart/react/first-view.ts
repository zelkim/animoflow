interface Size {
  width: number;
  height: number;
}
/** Empty room around a whole chart, as a share of its size. */
export const PADDING = 0.04;
const READABLE = 0.6;
const START = 0.8;

/** Where the canvas starts: the whole chart if it can be read that way, else Year 1 at a readable size. */
export function firstView(chart: Size, room: Size) {
  const around = 1 + 2 * PADDING;
  const zoom = Math.min(room.width / (chart.width * around), room.height / (chart.height * around), 1);
  if (zoom < READABLE) return { x: 0, y: 0, zoom: START };
  return { x: (room.width - chart.width * zoom) / 2, y: (room.height - chart.height * zoom) / 2, zoom };
}
