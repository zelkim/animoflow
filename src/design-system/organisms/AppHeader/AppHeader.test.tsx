import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { AppHeader } from './AppHeader';

const links = [{ label: 'Programs', href: '/' }, { label: 'Design', href: '/design' }];

it('[B1] marks the current page and no other', () => {
  renderUi(<AppHeader links={links} current="/design" />);
  expect(screen.getByRole('link', { name: 'Design' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Programs' })).not.toHaveAttribute('aria-current');
});
it('[B2] the name of the app goes home', () => {
  renderUi(<AppHeader links={links} current="/design" />);
  expect(screen.getByRole('link', { name: 'animoflow' })).toHaveAttribute('href', '/');
});
it('[B3] shows page-wide buttons', () => {
  renderUi(<AppHeader links={links} current="/" actions={<button type="button">Theme</button>} />);
  expect(screen.getByRole('button', { name: 'Theme' })).toBeVisible();
});
