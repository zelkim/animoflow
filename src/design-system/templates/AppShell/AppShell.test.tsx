import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { AppShell } from './AppShell';

it('[B1] the first Tab offers a way past the navigation to the content', async () => {
  const { user } = renderUi(<AppShell header={<a href="/">Home</a>}>Content</AppShell>);
  await user.tab();
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
  expect(screen.getByRole('main')).toHaveAttribute('id', 'content');
});
it('[B2] header, side navigation and content are separate landmarks', () => {
  renderUi(<AppShell header="Top" sidebar="Links" sidebarLabel="Components">Content</AppShell>);
  expect(screen.getByRole('banner')).toHaveTextContent('Top');
  expect(screen.getByRole('navigation', { name: 'Components' })).toHaveTextContent('Links');
  expect(screen.getByRole('main')).toHaveTextContent('Content');
});
it('[B3] without a sidebar there is no empty navigation', () => {
  renderUi(<AppShell header="Top">Content</AppShell>);
  expect(screen.queryByRole('navigation')).toBe(null);
});
