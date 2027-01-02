import { beforeEach, expect, it, vi } from 'vitest';
import { dismissBorrowed, isBorrowedDismissed } from './recall';

beforeEach(() => localStorage.clear());

it('[B1] a dismissed note stays away for that program and ID only', () => {
  dismissBorrowed('BSA', '124');
  expect([isBorrowedDismissed('BSA', '124'), isBorrowedDismissed('BSA', '126'), isBorrowedDismissed('BSCS-ST', '124')]).toEqual([true, false, false]);
});
it('[B2] when nothing can be stored, the note comes back and nothing breaks', () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('full'); } });
  dismissBorrowed('BSA', '124');
  expect(isBorrowedDismissed('BSA', '124')).toBe(false);
  vi.unstubAllGlobals();
});
