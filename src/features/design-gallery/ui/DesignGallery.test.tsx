import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { renderUi, screen, within } from '@tests/render';
import { DesignGallery } from './DesignGallery';

it('[B1] shows every variant of a component, and its hostile-data preview', () => {
  renderUi(<DesignGallery />);
  const panel = within(screen.getByRole('region', { name: 'Badge' }));
  expect(panel.getByText('Official')).toBeVisible();
  expect(panel.getByText('Hostile data')).toBeVisible();
});
it('[B2] the side navigation links to each component', () => {
  renderUi(<DesignGallery />);
  const nav = within(screen.getByRole('navigation', { name: 'Components' }));
  const registry: { name: string }[] = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../../../design-system/registry.json'), 'utf8'));
  expect(registry.length).toBeGreaterThan(30);
  expect(nav.getAllByRole('link').map((l) => l.textContent).sort()).toEqual(registry.map((c) => c.name).sort());
  expect(nav.getByRole('link', { name: 'CourseBox' })).toHaveAttribute('href', '#CourseBox');
});
it('[B3] page templates open on their own page instead of inside the gallery', () => {
  renderUi(<DesignGallery />);
  const panel = within(screen.getByRole('region', { name: 'AppShell' }));
  expect(panel.getByRole('link', { name: 'Without side navigation' })).toHaveAttribute('href', '/design/appshell-without-side-navigation');
  expect(screen.getAllByRole('main')).toHaveLength(1);
});
