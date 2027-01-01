import { expect, it } from 'vitest';
import { borrowingIds, closestId } from './closest';

it('[B1] borrows for every gap, and for two IDs after the newest one', () => {
  expect(borrowingIds(['119', '120', '123'], '126')).toEqual(['121', '122', '124', '125']);
  expect(borrowingIds(['123', '125'], '125')).toEqual(['124']);
});
it('[B2] never borrows for an ID that no program has yet, or from before the first one', () => {
  expect(borrowingIds(['125'], '126')).toEqual(['126']);
  expect([closestId(['125'], '127', '126'), closestId(['125'], '124', '126'), closestId(['118'], '126', '126')]).toEqual([null, null, null]);
});
it('[B3] takes the closest ID, and the older one of two', () => {
  expect([closestId(['119', '123'], '120', '126'), closestId(['119', '123'], '122', '126'), closestId(['123', '125'], '124', '126'), closestId(['123'], '125', '126')]).toEqual(['119', '123', '123', '123']);
});
it('[B4] an ID with a flowchart of its own borrows nothing', () => {
  expect([closestId(['123', '125'], '123', '126'), borrowingIds([], '126'), closestId(['123'], 'abc', '126')]).toEqual([null, [], null]);
});
