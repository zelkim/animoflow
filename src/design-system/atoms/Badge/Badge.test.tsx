import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Badge } from './Badge';

it('[B1] shows its text', () => {
  renderUi(<Badge>Draft</Badge>);
  expect(screen.getByText('Draft')).toBeVisible();
});
it.each(['warning', 'danger'] as const)('[B2] a %s badge has an icon, so color is not the only sign', (tone) => {
  const { container } = renderUi(<Badge tone={tone}>Outdated</Badge>);
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});
it('[B3] a neutral badge has no icon', () => {
  const { container } = renderUi(<Badge>Draft</Badge>);
  expect(container.querySelectorAll('svg')).toHaveLength(0);
});
it('[B4] text that may be cut is complete in its title', () => {
  renderUi(<Badge>Invitation expired 12 days ago</Badge>);
  expect(screen.getByText('Invitation expired 12 days ago')).toHaveAttribute('title', 'Invitation expired 12 days ago');
});
