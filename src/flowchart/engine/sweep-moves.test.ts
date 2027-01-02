import { expect, it } from 'vitest';
import { allChecklists, problems } from '../../../tests/sweep';
import { layout } from './index';

it.each([3, 4, 5, 7])('[B12] 166 real charts stay clean with one in %i courses moved', (share) => {
  const found = allChecklists().filter((_, i) => i % 9 === 0).flatMap((c) => {
    const before = layout(c);
    const moves = Object.fromEntries(before.boxes.filter((_, i) => i % share === 0).map((b, i) => {
      const column = before.columns[(b.column + share - 3) % before.columns.length];
      return [b.key, { year: column?.year ?? 1, term: column?.term ?? 1, row: (i * share) % 9 }];
    }));
    return problems(c, layout(c, { moves, editing: true })).filter((p) => p !== 'a course is not in its printed term');
  });
  expect(found).toEqual([]);
});
