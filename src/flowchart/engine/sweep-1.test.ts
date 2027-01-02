import { expect, it } from 'vitest';
import { sweep } from '../../../tests/sweep';

it('[B1] share 2 of 4 of all 1,721 checklists: every course in its term, nothing overlaps, no arrow through a box', () => {
  expect(sweep(1, 4)).toEqual({ count: 430, found: [] });
});
