import { beforeEach, expect, it } from 'vitest';
import { course } from '@tests/course';
import { newDraft } from './draft';
import { listDrafts, readDraft, removeDraft, saveDraft } from './storage';

const draft = (day: number) => ({ ...newDraft('TEST', '123', { programName: 'Test', college: 'CCS', courses: [course('A', '1-1')] }), updatedAt: `2027-01-0${day}T00:00:00.000Z` });
beforeEach(() => localStorage.clear());

it('[B1] a draft is kept on the device without signing in', () => {
  const d = draft(1);
  expect(saveDraft(d)).toBe(true);
  expect(readDraft(d.id)).toEqual(d);
});
it('[B2] drafts are listed with the last changed first, and damaged ones left out', () => {
  const [a, b] = [draft(1), draft(2)];
  saveDraft(a);
  saveDraft(b);
  localStorage.setItem('animoflow:draft:broken', '{broken');
  expect(listDrafts().map((d) => d.id)).toEqual([b.id, a.id]);
});
it('[B3] a deleted draft is gone', () => {
  const d = draft(1);
  saveDraft(d);
  removeDraft(d.id);
  expect(listDrafts()).toEqual([]);
});
