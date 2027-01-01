import { useEffect, useState } from 'react';
import { IconButton } from '@/design-system';
import { currentTheme, switchTheme, type Theme } from '@/shared/theme';

export function ThemeButton() {
  // The server cannot know the theme, so the real one is read once the page runs.
  const [theme, setTheme] = useState<Theme>('light');
  useEffect(() => setTheme(currentTheme()), []);
  return <IconButton icon={theme === 'dark' ? 'moon' : 'sun'} label="Dark theme" pressed={theme === 'dark'} onClick={() => setTheme(switchTheme())} />;
}
