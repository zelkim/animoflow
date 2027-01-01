export type Theme = 'light' | 'dark';

/** Dark unless someone chose light. Document.astro applies a saved choice before first paint. */
export function currentTheme(): Theme {
  return document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark';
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
