import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { listVersions, readVersion, removeVersion, saveVersion } from './storage';
import { newVersion, type Version } from './version';

const at = (day: number, name = `v${day}`): Version => ({ ...newVersion('BSA', '123'), name, updatedAt: `2027-01-0${day}T00:00:00.000Z` });
beforeEach(() => localStorage.clear());
afterEach(() => void vi.restoreAllMocks());

it('[B1] a saved version can be read again', () => {
  const v = at(1);
  expect(saveVersion(v)).toBe(true);
  expect(readVersion(v.id)).toEqual(v);
});
it('[B2] the list shows the last changed version first', () => {
  for (const day of [2, 3, 1]) saveVersion(at(day));
  expect(listVersions().versions.map((v) => v.name)).toEqual(['v3', 'v2', 'v1']);
});
it('[B3] a deleted version is gone, and the others stay', () => {
  const [a, b] = [at(1), at(2)];
  saveVersion(a);
  saveVersion(b);
  removeVersion(a.id);
  expect([readVersion(a.id), listVersions().versions.map((v) => v.name)]).toEqual([null, ['v2']]);
});
it('[B4] a damaged entry is counted and left alone, and does not hide the rest', () => {
  saveVersion(at(1));
  localStorage.setItem('animoflow:version:broken', '{oops');
  localStorage.setItem('someone-else', 'x');
  expect(listVersions()).toEqual({ versions: [expect.objectContaining({ name: 'v1' })], unreadable: 1 });
  expect(localStorage.getItem('animoflow:version:broken')).toBe('{oops');
});
it('[B5] when the browser refuses to store, saving says so', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
  expect(saveVersion(at(1))).toBe(false);
});
