import { expect, it } from 'vitest';
import { sweep } from '../../../tests/sweep';

it('[B1] share 3 of 4 of all 1,496 checklists: every course in its term, nothing overlaps, no arrow through a box', () => {
  expect(sweep(2, 4)).toEqual({ count: 374, found: [] });
});
