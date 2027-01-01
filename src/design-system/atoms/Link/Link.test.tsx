import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Link } from './Link';

it('[B1] goes to its address', () => {
  renderUi(<Link href="/design">Design</Link>);
  expect(screen.getByRole('link', { name: 'Design' })).toHaveAttribute('href', '/design');
});
it('[B2] an external link says it opens a new tab and hides where it came from', () => {
  renderUi(<Link href="https://docs.animo.li" external>animoAPI</Link>);
  const link = screen.getByRole('link', { name: 'animoAPI (opens in a new tab)' });
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noreferrer');
});
it('[B3] the current page is announced as current', () => {
  renderUi(<Link href="/design" current>Design</Link>);
  expect(screen.getByRole('link', { name: 'Design' })).toHaveAttribute('aria-current', 'page');
});
