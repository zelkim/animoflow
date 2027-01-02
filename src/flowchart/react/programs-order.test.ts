import { expect, it } from 'vitest';
import { searchPrograms } from './programs';

const program = (code: string) => ({ program: code, name: code, shortName: code, college: 'CCS', batchIds: ['123'] });
const found = (query: string) => searchPrograms([program('BS-TIX'), program('BSTI')], query, '').map((p) => p.program);

it('[B1] the exact code comes before a longer one that the alphabet puts first', () => {
  expect(found('bsti')).toEqual(['BSTI', 'BS-TIX']);
});
it('[B2] spaces around a search change nothing', () => {
  expect(found('  bsti ')).toEqual(['BSTI', 'BS-TIX']);
});
