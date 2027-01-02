import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Button } from '../../atoms/Button';
import { Tooltip } from './Tooltip';

it('[B1] appears when its control gets keyboard focus, and Escape closes it', async () => {
  const { user } = renderUi(<Tooltip text="Fit to screen"><Button>Fit</Button></Tooltip>);
  await user.tab();
  expect(await screen.findByText('Fit to screen')).toBeVisible();
  await user.keyboard('{Escape}');
  expect(screen.queryByText('Fit to screen')).toBe(null);
});
it('[B2] describes its control to screen readers without opening', () => {
  renderUi(<Tooltip text="Fit to screen"><Button>Fit</Button></Tooltip>);
  expect(screen.getByRole('button', { name: 'Fit' })).toHaveAccessibleDescription('Fit to screen');
});
