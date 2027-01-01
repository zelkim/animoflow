import { expect, it } from 'vitest';
import { sweepPaper } from '../../../tests/sweep-paper';

it('[B1] share 1 of 4 of all 1,496 checklists: on both papers, no text is under 6 pt, and nothing overlaps or runs off the page', () => {
  expect(sweepPaper(0, 4)).toEqual({ enough: true, found: [] });
});
