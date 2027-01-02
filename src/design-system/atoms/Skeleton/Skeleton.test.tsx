import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Skeleton } from './Skeleton';

it('[B1] draws as many placeholders as the content will have', () => {
  const { container } = renderUi(<Skeleton shape="course" count={4} />);
  expect(container.querySelectorAll('[data-skeleton="course"]')).toHaveLength(4);
});
it('[B2] is hidden from screen readers', () => {
  const { container } = renderUi(<Skeleton shape="text" />);
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  expect(screen.queryByText(/./)).toBe(null);
});
