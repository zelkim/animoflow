import { expect, it } from 'vitest';
import { sweepPaper } from '../../../tests/sweep-paper';

it('[B1] share 3 of 8 of all 1,721 checklists: on both papers, no text is under 6 pt, and nothing overlaps or runs off the page', () => {
  expect(sweepPaper(2, 8)).toEqual({ enough: true, found: [] });
});
