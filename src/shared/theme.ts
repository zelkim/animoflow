export type Theme = 'light' | 'dark';

/** The chosen theme, or the device's when nothing was chosen. Document.astro applies a saved choice before first paint. */
export function currentTheme(): Theme {
  const chosen = document.documentElement.dataset['theme'];
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function switchTheme(): Theme {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset['theme'] = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Storage can be blocked. The choice then lasts until the page closes.
  }
  return next;
}
