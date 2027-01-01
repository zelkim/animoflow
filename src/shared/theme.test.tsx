import { beforeEach, describe, expect, it, vi } from 'vitest';
import { currentTheme, switchTheme } from './theme';

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset['theme'];
});

describe('theme', () => {
  it('[B1] with no choice made, it is dark, even on a device set to light', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(currentTheme()).toBe('dark');
  });
  it('[B2] switching changes the page and is remembered', () => {
    expect(switchTheme()).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(switchTheme()).toBe('dark');
  });
  it('[B4] a choice already made is kept', () => {
    document.documentElement.dataset['theme'] = 'light';
    expect(currentTheme()).toBe('light');
  });
  it('[B3] when the browser blocks storage, switching still changes the page', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('blocked');
    });
    expect(switchTheme()).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });
});
