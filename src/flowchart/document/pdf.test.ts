import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readPalette } from './palette';
import { toPdf } from './pdf';
import type { Page } from './types';

const tokens = readFileSync(new URL('../../design-system/tokens/tokens.css', import.meta.url), 'utf8');
const palette = readPalette((name) => new RegExp(`${name}: (#\\w{6});`).exec(tokens)?.[1] ?? '');
const font = (name: string) => readFileSync(new URL(`../../../public/fonts/Geist-${name}.ttf`, import.meta.url)).toString('base64');
const fonts = { regular: font('Regular'), bold: font('SemiBold') };
const page = (text: string, bold = false): Page => ({
  width: 842,
  height: 595,
  shapes: [
    { kind: 'box', x: 10, y: 10, width: 50, height: 20, fill: 'tint-blue', stroke: 'ink', radius: 2 },
    { kind: 'text', x: 20, y: 30, text, size: 9, bold, color: 'ink', align: 'left' },
    { kind: 'line', points: [{ x: 1, y: 1 }, { x: 9, y: 1 }, { x: 9, y: 9 }], color: 'wire', width: 0.7, dotted: true },
  ],
});
/** What a PDF reader finds when it searches: glyph numbers turned back into letters by the tables in the file. */
function words(pdf: string) {
  const letters = [...pdf.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)].map((table) => new Map([...(table[1] ?? '').matchAll(/<(\w{4})><(\w{4})>/g)].map((m) => [m[1]?.toLowerCase(), String.fromCharCode(Number.parseInt(m[2] ?? '', 16))])));
  return [...pdf.matchAll(/<([0-9a-f]+)> Tj/gi)].map((m) => letters.map((l) => (m[1]?.match(/.{4}/g) ?? []).map((g) => l.get(g.toLowerCase()) ?? '').join('')));
}

it('[B1] makes one PDF page per page, in its size, with searchable text', async () => {
  const pdf = Buffer.from(await toPdf([page('CCPROG1'), page('Señor', true)], fonts, palette, { compress: false })).toString('latin1');
  expect(pdf.slice(0, 5)).toBe('%PDF-');
  expect(pdf.match(/\/MediaBox \[0 0 842\.?0* 595\.?0*\]/g)).toHaveLength(2);
  expect(words(pdf).map((w, i) => w.includes(['CCPROG1', 'Señor'][i] ?? ''))).toEqual([true, true]);
});
it('[B2] a whole program stays small enough to send in a chat', async () => {
  const many = Array.from({ length: 4 }, (_, n) => ({ ...page('x'), shapes: Array.from({ length: 600 }, (_x, i) => page(`COURSE${n}${i}`).shapes).flat() }));
  const size = (await toPdf(many, fonts, palette)).byteLength;
  expect([size > 10_000, size < 400_000]).toEqual([true, true]);
});
it('[B3] refuses to print with a color missing', () => {
  expect(() => readPalette((name) => (name === '--paper-rule' ? '' : 'x'))).toThrow('tokens.css has no --paper-rule');
});
