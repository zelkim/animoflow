import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Icon } from './Icon';

it('[B1] with a label, it is an image with that name', () => {
  renderUi(<Icon name="search" label="Search" />);
  expect(screen.getByRole('img', { name: 'Search' }).tagName).toBe('svg');
});
it('[B2] without a label, screen readers skip it', () => {
  const { container } = renderUi(<Icon name="search" />);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});
