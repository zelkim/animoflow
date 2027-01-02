import { expect, it, vi } from 'vitest';
import { deferred, renderUi, screen } from '@tests/render';
import { IconButton } from './IconButton';

it('[B1] is named by its label, since it shows no text', () => {
  renderUi(<IconButton icon="x" label="Close" />);
  expect(screen.getByRole('button', { name: 'Close' })).toHaveTextContent('');
});
it('[B2] a double click on a slow action sends one request', async () => {
  const save = vi.fn(() => deferred<void>().promise);
  const { user } = renderUi(<IconButton icon="x" label="Remove" onClick={save} />);
  await user.dblClick(screen.getByRole('button'));
  expect(save).toHaveBeenCalledTimes(1);
});
it('[B3] a toggle announces whether it is on', () => {
  renderUi(<IconButton icon="moon" label="Dark theme" pressed />);
  expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'true');
});
