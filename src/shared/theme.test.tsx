import { beforeEach, describe, expect, it, vi } from 'vitest';
import { currentTheme, switchTheme } from './theme';

const device = (dark: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: dark }));
beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset['theme'];
});

describe('theme', () => {
  it.each([
    [true, 'dark'],
    [false, 'light'],
  ])('[B1] with no choice made, it follows the device (prefers dark: %s)', (dark, theme) => {
    device(dark);
    expect(currentTheme()).toBe(theme);
  });
  it('[B2] switching changes the page and is remembered', () => {
    device(false);
    expect(switchTheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(switchTheme()).toBe('light');
  });
  it('[B4] a choice already made wins over the device', () => {
    device(true);
    document.documentElement.dataset['theme'] = 'light';
    expect(currentTheme()).toBe('light');
  });
  it('[B3] when the browser blocks storage, switching still changes the page', () => {
    device(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('blocked');
    });
    expect(switchTheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
});
