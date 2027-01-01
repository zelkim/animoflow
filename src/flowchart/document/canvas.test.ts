import { expect, it } from 'vitest';
import { drawPage } from './canvas';
import { readPalette } from './palette';
import type { Page } from './types';
import { widthOf } from './widths';

const palette = readPalette((name) => name);
/** Writes down what is drawn, with the look it is drawn in. */
function recorder(width: number, height: number) {
  const calls: unknown[][] = [];
  const look: Record<string, unknown> = { canvas: { width, height } };
  const context = new Proxy(look, {
    get: (target, key) => (key in target ? target[String(key)] : (...args: unknown[]) => void calls.push([String(key), ...args, ...(key === 'fillText' || key === 'fillRect' || key === 'fill' ? [look.fillStyle] : key === 'stroke' ? [look.strokeStyle, look.lineWidth] : [])])),
    set: (target, key, value) => ((target[String(key)] = value), true),
  });
  return { calls, look, context: context as unknown as CanvasRenderingContext2D };
}
const page = (...shapes: Page['shapes']): Page => ({ width: 100, height: 50, shapes });

it('[B1] fills the canvas with white paper, scaled to its size', () => {
  const { calls, context } = recorder(300, 150);
  drawPage(page(), context, palette);
  expect(calls).toContainEqual(['setTransform', 3, 0, 0, 3, 0, 0]);
  expect(calls).toContainEqual(['fillRect', 0, 0, 100, 50, '--paper-paper']);
});
it('[B2] puts text where the PDF puts it, whatever its alignment', () => {
  const { calls, look, context } = recorder(100, 50);
  const text = { kind: 'text', text: 'CCPROG1', x: 60, y: 20, size: 10, bold: true, color: 'muted' } as const;
  drawPage(page({ ...text, align: 'left' }, { ...text, align: 'right' }, { ...text, align: 'center' }), context, palette);
  const width = widthOf('CCPROG1', 10, true);
  expect(calls.filter(([what]) => what === 'fillText')).toEqual([60, 60 - width, 60 - width / 2].map((x) => ['fillText', 'CCPROG1', x, 20, '--paper-muted']));
  expect(look.font).toBe('600 10px "Animo Paper"');
});
it('[B3] draws boxes, arrows and their heads in their own colors, and dots only soft arrows', () => {
  const { calls, context } = recorder(100, 50);
  const points = [{ x: 1, y: 2 }, { x: 9, y: 2 }];
  drawPage(page({ kind: 'box', x: 1, y: 1, width: 5, height: 5, fill: 'tint-blue', stroke: 'ink' }, { kind: 'line', points, color: 'wire', width: 0.6, dotted: true }, { kind: 'line', points, color: 'rule', width: 0.4 }, { kind: 'head', points, color: 'wire' }), context, palette);
  expect(calls.filter(([what]) => what === 'fill').map((c) => c.at(-1))).toEqual(['--paper-tint-blue', '--paper-wire']);
  expect(calls.filter(([what]) => what === 'stroke').map((c) => c.at(-2))).toEqual(['--paper-ink', '--paper-wire', '--paper-rule']);
  expect(calls.filter(([what]) => what === 'setLineDash')).toEqual([['setLineDash', []], ['setLineDash', [1.4, 1.4]], ['setLineDash', []]]);
});
