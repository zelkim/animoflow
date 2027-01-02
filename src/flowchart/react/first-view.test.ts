import { expect, it } from 'vitest';
import { firstView } from './first-view';

it('[B1] a chart that fits at a readable size is shown whole, in the middle', () => {
  // 1000 x 500 in 1000 x 1000: with 4% room on each side, zoom is 1 / 1.08
  const view = firstView({ width: 1000, height: 500 }, { width: 1000, height: 1000 });
  expect(view.zoom).toBeCloseTo(0.926, 3);
  expect([Math.round(view.x), Math.round(view.y)]).toEqual([37, 269]);
});
it('[B2] a small chart is not blown up', () => {
  expect(firstView({ width: 100, height: 100 }, { width: 1000, height: 1000 })).toEqual({ x: 450, y: 450, zoom: 1 });
});
it('[B3] a chart too large to read whole starts at Year 1, in a readable size', () => {
  expect(firstView({ width: 2300, height: 770 }, { width: 1120, height: 780 })).toEqual({ x: 0, y: 0, zoom: 0.8 });
});
it('[B4] exactly readable is shown whole, and a little less is not', () => {
  const chart = { width: 1000, height: 100 };
  expect(firstView(chart, { width: 648, height: 900 }).zoom).toBeCloseTo(0.6, 5);
  expect(firstView(chart, { width: 647, height: 900 }).zoom).toBe(0.8);
});
