import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { listVersions, readVersion, removeVersion, saveVersion } from './storage';
import { newVersion, type Version } from './version';

const at = (day: number, name = `v${day}`): Version => ({ ...newVersion('BSA', '123'), name, updatedAt: `2027-01-0${day}T00:00:00.000Z` });
beforeEach(() => localStorage.clear());
afterEach(() => void vi.unstubAllGlobals());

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
  localStorage.setItem('animoflow:version:broken', '{broken');
  localStorage.setItem('someone-else', 'x');
  expect(listVersions()).toEqual({ versions: [expect.objectContaining({ name: 'v1' })], unreadable: 1 });
  expect(localStorage.getItem('animoflow:version:broken')).toBe('{broken');
});
it('[B5] when the browser refuses to store, saving says so', () => {
  vi.stubGlobal('localStorage', { setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } });
  expect(saveVersion(at(1))).toBe(false);
});
it('[B6] when the browser blocks storage altogether, there are no versions and no crash', () => {
  const blocked = () => { throw new DOMException('blocked', 'SecurityError'); };
  vi.stubGlobal('localStorage', new Proxy({}, { get: blocked, ownKeys: blocked }));
  expect([readVersion('x'), listVersions()]).toEqual([null, { versions: [], unreadable: 0 }]);
});
