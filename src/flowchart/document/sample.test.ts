import { expect, it } from 'vitest';
import { sweepPaper } from '../../../tests/sweep-paper';

it('[B1] a sample of 12 checklists, for the planted-bug check: on both papers, no text is under 6 pt, and nothing overlaps or runs off the page', () => {
  expect(sweepPaper(7, 125)).toEqual({ enough: true, found: [] });
});
