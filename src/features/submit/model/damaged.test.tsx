import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { course } from '@tests/course';
import { newDraft } from './draft';
import { draftKey, listDrafts, readDraft, saveDraft } from './storage';

const courses = [course('A', '1-1')];
const draft = () => ({ ...newDraft('TEST', '123', { programName: 'Test', college: 'CCS', courses }), id: 'd', updatedAt: '2027-01-01T00:00:00.000Z' });
const stored = (change: object) => {
  localStorage.setItem(draftKey('d'), JSON.stringify({ ...draft(), ...change }));
  return readDraft('d');
};
beforeEach(() => localStorage.clear());
afterEach(() => void vi.unstubAllGlobals());

it('[B1] an unfinished draft is kept: no name, no college, no courses, nothing it started from', () => {
  const unfinished = { programName: '', college: '', courses: [], original: null };
  expect(stored(unfinished)).toMatchObject(unfinished);
});
it.each([
  ['no id', { id: '' }],
  ['a program that is not text', { program: 5 }],
  ['a college that is not text', { college: null }],
  ['courses that are not a list', { courses: 'A' }],
  ['a damaged course', { courses: [{ code: 'A' }] }],
  ['a damaged original', { original: [{ code: 'A' }] }],
  ['an original that is not a list', { original: 'A' }],
])('[B2] a draft with %s is not opened', (_what, change) => {
  expect(stored(change)).toBe(null);
});
it('[B3] other things in storage are not drafts', () => {
  saveDraft(draft());
  localStorage.setItem('someone-else', JSON.stringify({ ...draft(), id: 'other' }));
  expect(listDrafts().map((d) => d.id)).toEqual(['d']);
});
it('[B4] a browser that blocks storage has no drafts, says saving failed, and does not crash', () => {
  const blocked = () => { throw new DOMException('blocked', 'SecurityError'); };
  vi.stubGlobal('localStorage', new Proxy({}, { get: () => blocked, ownKeys: blocked }));
  expect([saveDraft(draft()), readDraft('d'), listDrafts()]).toEqual([false, null, []]);
});
