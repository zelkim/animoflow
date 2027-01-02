import { expect, it } from 'vitest';
import { newVersion, parseVersion } from './version';

const good = { ...newVersion('BSA', '123'), updatedAt: '2027-01-01T00:00:00.000Z' };
const changes = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`C${i}`, { color: 'red' }]));

it('[B1] a file or link may change 400 courses, and no more', () => {
  expect([parseVersion({ ...good, changes: changes(400) }) !== null, parseVersion({ ...good, changes: changes(401) })]).toEqual([true, null]);
});
it.each(['x123', '123x', '12345', ''])('[B2] an ID number that is "%s" is refused', (batchId) => {
  expect(parseVersion({ ...good, batchId })).toBe(null);
});
it('[B3] a flowchart of a program with a very long name can be read again', () => {
  const version = newVersion('X'.repeat(60), '123');
  expect([version.name.length, parseVersion(version)]).toEqual([60, version]);
});
