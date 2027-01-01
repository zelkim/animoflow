import { beforeEach, expect, it } from 'vitest';
import { renderUi, screen, within } from '@tests/render';
import { DesignGallery } from './DesignGallery';

beforeEach(() => void delete document.documentElement.dataset['theme']);

it('[B1] shows every variant of a component, and its hostile-data preview', () => {
  renderUi(<DesignGallery />);
  const panel = within(screen.getByRole('region', { name: 'Badge' }));
  expect(panel.getByText('Official')).toBeVisible();
  expect(panel.getByText('Hostile data')).toBeVisible();
});
it('[B2] the side navigation links to each component', () => {
  renderUi(<DesignGallery />);
  const nav = within(screen.getByRole('navigation', { name: 'Components' }));
  expect(nav.getAllByRole('link')).toHaveLength(27);
  expect(nav.getByRole('link', { name: 'CourseBox' })).toHaveAttribute('href', '#CourseBox');
});
it('[B3] page templates open on their own page instead of inside the gallery', () => {
  renderUi(<DesignGallery />);
  const panel = within(screen.getByRole('region', { name: 'AppShell' }));
  expect(panel.getByRole('link', { name: 'Without side navigation' })).toHaveAttribute('href', '/design/appshell-without-side-navigation');
  expect(screen.getAllByRole('main')).toHaveLength(1);
});
it('[B4] starts dark, and the theme button switches to light', async () => {
  const { user } = renderUi(<DesignGallery />);
  expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'Dark theme' }));
  expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'false');
});
