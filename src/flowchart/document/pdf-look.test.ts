import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readPalette } from './palette';
import { toPdf } from './pdf';
import type { Shape } from './types';
import { widthOf } from './widths';

const font = (name: string) => readFileSync(new URL(`../../../public/fonts/Geist-${name}.ttf`, import.meta.url)).toString('base64');
const fonts = { regular: font('Regular'), bold: font('SemiBold') };
const palette = { ...readPalette(() => 'black'), ink: 'red', wire: 'lime', 'tint-blue': 'blue' };
/** The drawing commands of a one-page PDF, 100 by 50. In a PDF, y counts from the bottom. */
async function commands(...shapes: Shape[]) {
  const pdf = Buffer.from(await toPdf([{ width: 100, height: 50, shapes }], fonts, palette, { compress: false })).toString('latin1');
  return (/stream\n([\s\S]*?)endstream/.exec(pdf)?.[1] ?? '').split('\n').map((l) => l.trim());
}
const text = (align: 'left' | 'center' | 'right'): Shape => ({ kind: 'text', x: 60, y: 20, text: 'CCPROG1', size: 10, bold: true, color: 'ink', align });
const line = (dotted: boolean): Shape => ({ kind: 'line', points: [{ x: 10, y: 10 }, { x: 30, y: 10 }, { x: 30, y: 25 }], color: 'wire', width: 0.6, dotted });
const box = (look: object): Shape => ({ kind: 'box', x: 10, y: 10, width: 20, height: 5, ...look });

it('[I1] text starts where the page says, for every alignment', async () => {
  const width = widthOf('CCPROG1', 10, true);
  for (const [align, x] of [['left', 60], ['center', 60 - width / 2], ['right', 60 - width]] as const) {
    const [left, bottom] = ((await commands(text(align))).find((c) => c.endsWith(' Td')) ?? '').split(' ').map(Number);
    expect([left?.toFixed(1), bottom]).toEqual([x.toFixed(1), 30]);
  }
});
it('[I2] a line goes through all its points, and only a dotted one is broken up', async () => {
  const [solid, dotted] = [await commands(line(false)), await commands(line(true))];
  const path = solid.filter((c) => / [ml]$/.test(c)).map((c) => c.split(' ').slice(0, 2).map(Number));
  expect(path).toEqual([[10, 40], [30, 40], [30, 25]]);
  expect([solid.some((c) => /^\[1\.[34]/.test(c)), dotted.some((c) => /^\[1\.[34]/.test(c))]).toEqual([false, true]);
  expect(solid.filter((c) => c === 'S')).toHaveLength(1);
});
it('[I3] a box is filled, outlined or both, as the page says', async () => {
  const ends = async (look: object) => (await commands(box(look))).filter((c) => ['f', 'S', 'B'].includes(c));
  expect([await ends({ fill: 'tint-blue' }), await ends({ stroke: 'ink' }), await ends({ fill: 'tint-blue', stroke: 'ink' })]).toEqual([['f'], ['S'], ['B']]);
});
it('[I4] an arrow head is a filled shape in its own color', async () => {
  const drawn = await commands({ kind: 'head', points: [{ x: 50, y: 20 }, { x: 45, y: 18 }, { x: 45, y: 22 }], color: 'wire' });
  expect([drawn.some((c) => /^0\.? 1\.? 0\.? rg$/.test(c)), drawn.filter((c) => c === 'f').length, drawn.includes('S')]).toEqual([true, 1, false]);
});
