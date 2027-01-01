import { readFileSync } from 'node:fs';
import { jsPDF } from 'jspdf';
import { expect, it } from 'vitest';
import { allChecklists } from '../../../tests/sweep';
import { printable, widthOf } from './widths';

it('[B1] text is as wide as the font files say', () => {
  const pdf = new jsPDF({ unit: 'pt' });
  for (const [file, style] of [['Regular', 'normal'], ['SemiBold', 'bold']] as const) {
    pdf.addFileToVFS(file, readFileSync(new URL(`../../../public/fonts/Geist-${file}.ttf`, import.meta.url)).toString('base64'));
    pdf.addFont(file, 'Geist', style);
  }
  for (const text of ['CCPROG1', 'NSTPCW1/LT1/RO1', '17(3)', 'Señor “Peñafrancia” – 2023', 'Wavy, illicit & Typical'])
    for (const bold of [false, true]) expect(widthOf(text, 10, bold)).toBeCloseTo(pdf.setFont('Geist', bold ? 'bold' : 'normal').setFontSize(10).getTextWidth(text), 1);
});
it('[B2] the font can draw every code, name and note animoAPI has', () => {
  const words = new Set(allChecklists().flatMap((c) => c.courses.flatMap((x) => [x.code, x.title, x.preNotes])));
  expect([...words].filter((w) => printable(w) !== w)).toEqual([]);
  expect(printable('漢字 ok')).toBe('?? ok');
});
