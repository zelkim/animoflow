import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Switch } from './Switch';

it('[B1] says whether it is on, and reports the change', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Switch label="Include my grades" checked={false} onChange={change} />);
  expect(screen.getByRole('switch', { name: 'Include my grades' })).not.toBeChecked();
  await user.click(screen.getByRole('switch'));
  expect(change).toHaveBeenCalledExactlyOnceWith(true);
});
it('[B2] its label can be pressed too, and the hint is read with it', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Switch label="Include my grades" hint="Anyone with the link sees them." checked onChange={change} />);
  expect(screen.getByRole('switch')).toBeChecked();
  expect(screen.getByRole('switch')).toHaveAccessibleDescription('Anyone with the link sees them.');
  await user.click(screen.getByText('Include my grades'));
  expect(change).toHaveBeenCalledExactlyOnceWith(false);
});
it('[B3] does nothing while disabled', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Switch label="Grades" checked={false} onChange={change} disabled />);
  await user.click(screen.getByText('Grades'));
  expect(change).not.toHaveBeenCalled();
});
