import { expect, it } from 'vitest';
import { apiCourse } from '@tests/api-course';
import { takenOf } from './usage';

it('[R1] a course that mostly has no term reads as one sentence', () => {
  const used = (program: string, ...terms: { year: number; term: number }[]) => ({ program, batchIds: ['123'], terms });
  expect(takenOf(apiCourse([{ usedBy: [used('P'), used('Q'), used('R', { year: 1, term: 2 })] }]))).toBe('Usually no fixed term');
});
