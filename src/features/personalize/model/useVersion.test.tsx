import { beforeEach, expect, it, vi } from 'vitest';
import { act, renderUi, screen } from '@tests/render';
import { readVersion, saveVersion } from './storage';
import { useVersion } from './useVersion';
import { newVersion, withChange } from './version';

let api: ReturnType<typeof useVersion>;
const start = newVersion('BSA', '123');
function Probe({ onFirstSave }: { onFirstSave?: () => void }) {
  api = useVersion(start, onFirstSave ? { onFirstSave } : {});
  return <p>{`${Object.keys(api.version.changes).join()} ${api.saved} ${api.canUndo}`}</p>;
}
const text = () => screen.getByRole('paragraph').textContent;
beforeEach(() => localStorage.clear());

it('[B1] stores nothing until something is changed, then stores at once', () => {
  const first = vi.fn();
  renderUi(<Probe onFirstSave={first} />);
  expect([text(), readVersion(start.id)]).toEqual([' unchanged false', null]);
  act(() => api.change((v) => withChange(v, 'A', { color: 'red' })));
  act(() => api.change((v) => withChange(v, 'B', { color: 'red' })));
  expect(text()).toBe('A,B saved true');
  expect(Object.keys(readVersion(start.id)?.changes ?? {})).toEqual(['A', 'B']);
  expect(first).toHaveBeenCalledTimes(1);
});
it('[B2] undo takes back one change at a time and stores that too', () => {
  renderUi(<Probe />);
  act(() => api.change((v) => withChange(v, 'A', { color: 'red' })));
  act(() => api.change((v) => withChange(v, 'B', { color: 'red' })));
  act(() => api.undo());
  expect([text(), Object.keys(readVersion(start.id)?.changes ?? {})]).toEqual(['A saved true', ['A']]);
  act(() => api.undo());
  expect(text()).toBe(' saved false');
});
it('[B3] undo takes back a whole typed note, not one letter', () => {
  renderUi(<Probe />);
  for (const note of ['H', 'Hi']) act(() => api.change((v) => withChange(v, 'A', { note }), 'note A'));
  act(() => api.undo());
  expect(text()).toBe(' saved false');
});
it('[B4] when storing fails, the change stays on screen and the failure is known', () => {
  const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
  renderUi(<Probe />);
  act(() => api.change((v) => withChange(v, 'A', { color: 'red' })));
  expect(text()).toBe('A failed true');
  full.mockRestore();
});
it('[B5] a change made in another tab shows up here instead of being overwritten', () => {
  renderUi(<Probe />);
  const other = withChange({ ...start, updatedAt: '2027-01-02T00:00:00.000Z' }, 'Z', { color: 'blue' });
  saveVersion(other);
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: `animoflow:version:${start.id}` })));
  expect(text()).toBe('Z saved false');
});
