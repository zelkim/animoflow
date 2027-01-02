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
  vi.stubGlobal('localStorage', { setItem: () => { throw new Error('full'); } });
  renderUi(<Probe />);
  act(() => api.change((v) => withChange(v, 'A', { color: 'red' })));
  expect(text()).toBe('A failed true');
  vi.unstubAllGlobals();
});
it('[B5] a change made in another tab shows up here instead of being overwritten', () => {
  renderUi(<Probe />);
  const other = withChange({ ...start, updatedAt: '2027-01-02T00:00:00.000Z' }, 'Z', { color: 'blue' });
  saveVersion(other);
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: `animoflow:version:${start.id}` })));
  expect(text()).toBe('Z saved false');
});
it('[B6] a first save that fails is not reported as stored', () => {
  const first = vi.fn();
  vi.stubGlobal('localStorage', { setItem: () => { throw new Error('full'); } });
  renderUi(<Probe onFirstSave={first} />);
  act(() => api.change((v) => withChange(v, 'A', { color: 'red' })));
  vi.unstubAllGlobals();
  expect(first).not.toHaveBeenCalled();
});
it('[B7] a change to another version, or deleting this one in another tab, keeps the changes here', () => {
  renderUi(<Probe />);
  act(() => api.change((v) => withChange(v, 'A', { color: 'red' })));
  const tell = (id: string) => act(() => void window.dispatchEvent(new StorageEvent('storage', { key: `animoflow:version:${id}` })));
  tell('another');
  expect(text()).toBe('A saved true');
  localStorage.clear();
  tell(start.id);
  expect(text()).toBe('A saved true');
});
it('[B8] undo with nothing to undo stores nothing', () => {
  renderUi(<Probe />);
  act(() => api.undo());
  expect([text(), readVersion(start.id)]).toEqual([' unchanged false', null]);
});
