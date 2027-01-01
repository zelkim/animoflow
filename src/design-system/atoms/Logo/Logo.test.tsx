import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { renderUi } from '@tests/render';
import { Logo } from './Logo';

const drawing = (ui: React.ReactElement) => renderUi(ui).container.querySelector('path')?.getAttribute('d') ?? '';

it('[B1] has a drawing of its own for each size, in lines only', () => {
  const { container } = renderUi(<><Logo /><Logo size="lg" /></>);
  const paths = [...container.querySelectorAll('path')];
  expect(paths.map((p) => p.getAttribute('fill'))).toEqual(['none', 'none']);
  expect(new Set(paths.map((p) => p.getAttribute('d'))).size).toBe(2);
});
it('[B2] is skipped by screen readers, because the name always stands beside it', () => {
  expect(renderUi(<Logo />).container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});
it('[B3] the browser tab shows the same drawing as the small logo', () => {
  const small = drawing(<Logo />);
  expect(small.length).toBeGreaterThan(40);
  expect(readFileSync(path.resolve(import.meta.dirname, '../../../../public/favicon.svg'), 'utf8')).toContain(`d="${small}"`);
});
