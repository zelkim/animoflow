import { useEffect, useState } from 'react';
import { IconButton } from '@/design-system';
import { currentTheme, switchTheme, type Theme } from '@/shared/theme';

export function ThemeButton() {
  // The server cannot know the theme, so the real one is read once the page runs.
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => setTheme(currentTheme()), []);
  const dark = theme === 'dark';
  return <IconButton icon={dark ? 'sun' : 'moon'} label={dark ? 'Use light theme' : 'Use dark theme'} onClick={() => setTheme(switchTheme())} />;
}
