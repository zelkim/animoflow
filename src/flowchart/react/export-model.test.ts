import { expect, it } from 'vitest';
import type { PaperChoices } from '../document';
import { colorsOf, fileNames, withHalf } from './export-model';

const both: PaperChoices = { flowchart: true, checklist: true, colors: true, grades: false, paper: 'long' };

it('[B1] takes only the colors from what someone changed', () => {
  expect(colorsOf({ A: { color: 'blue', note: 'x' }, B: { note: 'y' } })).toEqual({ A: 'blue' });
});
it('[B2] names one PDF, and one picture per page', () => {
  expect(fileNames('BSCS-ST', '123', 'pdf', 3)).toEqual(['BSCS-ST-123.pdf']);
  expect(fileNames('BSCS-ST', '123', 'png', 2)).toEqual(['BSCS-ST-123-page-1.png', 'BSCS-ST-123-page-2.png']);
  expect(fileNames('BSCS-ST', '123', 'png', 1)).toEqual(['BSCS-ST-123.png']);
});
it('[B3] keeps characters out of a name that files cannot have', () => {
  expect(fileNames('A/B: "C"', '123', 'pdf', 1)).toEqual(['A-B-C-123.pdf']);
});
it('[B4] one half can be turned off, but not both', () => {
  const chart = withHalf(both, 'checklist', false);
  expect([chart.flowchart, chart.checklist]).toEqual([true, false]);
  expect(withHalf(chart, 'flowchart', false)).toEqual(chart);
  expect(withHalf(chart, 'checklist', true)).toEqual(both);
});
