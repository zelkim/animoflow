import { expect, it } from 'vitest';
import { turnWheel, type Turn } from './wheel';

const view = { x: 10, y: 20, zoom: 1 };
const limits = { min: 0.15, max: 2 };
const turn = (change: Partial<Turn>): Turn => ({ deltaX: 0, deltaY: 100, deltaMode: 0, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, ...change });
const go = (change: Partial<Turn>, from = view, at = { x: 210, y: 120 }) => turnWheel(from, turn(change), at, limits);

it('[B1] with Shift the chart goes sideways, at the same zoom', () => {
  expect(go({ shiftKey: true })).toEqual({ x: -90, y: 20, zoom: 1 });
  expect(go({ shiftKey: true, deltaY: -100 })).toEqual({ x: 110, y: 20, zoom: 1 });
});
it('[B2] with Shift in a browser that turns the wheel sideways by itself, the chart moves just as far', () => {
  expect(go({ shiftKey: true, deltaX: 100, deltaY: 0 })).toEqual({ x: -90, y: 20, zoom: 1 });
});
it('[B3] with Alt the chart zooms, and the spot under the mouse stays there', () => {
  const near = go({ altKey: true, deltaY: -100 });
  const far = go({ altKey: true });
  expect([(near?.zoom ?? 0) > 1, (far?.zoom ?? 9) < 1]).toEqual([true, true]);
  for (const next of [near, far]) {
    expect(((210 - (next?.x ?? 0)) / (next?.zoom ?? 1))).toBeCloseTo(200);
    expect(((120 - (next?.y ?? 0)) / (next?.zoom ?? 1))).toBeCloseTo(100);
  }
});
it('[B4] at the closest and the farthest zoom, the chart stays where it is', () => {
  expect(go({ altKey: true, deltaY: -100 }, { x: 10, y: 20, zoom: 2 })).toEqual({ x: 10, y: 20, zoom: 2 });
  expect(go({ altKey: true }, { x: 10, y: 20, zoom: 0.15 })).toEqual({ x: 10, y: 20, zoom: 0.15 });
});
it('[B5] a wheel that counts in lines moves the chart a readable distance', () => {
  expect(go({ shiftKey: true, deltaY: 3, deltaMode: 1 })).toEqual({ x: -50, y: 20, zoom: 1 });
});
it('[B6] with Shift and Alt together it zooms', () => {
  expect(go({ shiftKey: true, altKey: true })?.zoom).toBeLessThan(1);
});
it('[I1] without Shift or Alt, and with Ctrl or Cmd, the wheel is left to the canvas', () => {
  expect([go({}), go({ ctrlKey: true, altKey: true }), go({ metaKey: true, shiftKey: true })]).toEqual([null, null, null]);
});
