import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { forgetOpened, recallId, recallOpened, rememberId, rememberOpened } from './recall';

beforeEach(() => localStorage.clear());
afterEach(() => void vi.unstubAllGlobals());
const open = (...programs: string[]) => programs.forEach((program) => rememberOpened({ program, id: '123' }));

it('[B1] an ID number is remembered until any ID is chosen again', () => {
  rememberId('123');
  expect(recallId()).toBe('123');
  rememberId('');
  expect([recallId(), localStorage.length]).toEqual(['', 0]);
});
it('[B2] the last three flowcharts are remembered, newest first, each once', () => {
  open('A', 'B', 'C', 'D', 'B');
  expect(recallOpened().map((o) => o.program)).toEqual(['B', 'D', 'C']);
});
it('[B3] the same program for two ID numbers is two flowcharts', () => {
  rememberOpened({ program: 'A', id: '123' });
  rememberOpened({ program: 'A', id: '124' });
  expect(recallOpened()).toEqual([{ program: 'A', id: '124' }, { program: 'A', id: '123' }]);
});
it('[B4] the flowcharts can be forgotten, and the ID number stays', () => {
  rememberId('123');
  open('A');
  forgetOpened();
  expect([recallOpened(), recallId()]).toEqual([[], '123']);
});
it.each(['{broken', '5', '[{"program":5}]', '["x"]'])('[B5] damaged data (%s) counts as nothing remembered', (text) => {
  rememberOpened({ program: 'A', id: '123' });
  const key = localStorage.key(0) ?? '';
  expect(key).toMatch(/^animoflow:/);
  localStorage.setItem(key, text);
  expect(recallOpened()).toEqual([]);
});
it('[B6] a browser that blocks storage remembers nothing and does not crash', () => {
  const blocked = () => { throw new DOMException('blocked', 'SecurityError'); };
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
  rememberId('123');
  open('A');
  expect([recallId(), recallOpened()]).toEqual(['', []]);
});
it('[B7] opening the same flowchart again does not list it twice', () => {
  open('A', 'B', 'A', 'A');
  expect(recallOpened().map((o) => o.program)).toEqual(['A', 'B']);
});
