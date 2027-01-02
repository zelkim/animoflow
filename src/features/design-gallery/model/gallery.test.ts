import { expect, it } from 'vitest';
import { templatePages } from './gallery';

it('[B1] only templates get their own page, one per variant', () => {
  expect(templatePages.map((p) => p.slug)).toEqual([
    'appshell-with-side-navigation',
    'appshell-without-side-navigation',
    'appshell-hostile-data',
    'canvaspage-full',
    'canvaspage-canvas-only',
    'canvaspage-hostile-data',
  ]);
});
