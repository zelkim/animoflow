import { expect, it, vi } from 'vitest';
import { deferred, renderUi, screen } from '@tests/render';
import { ErrorState } from './ErrorState';

it('[B1] says what failed and that it is not their fault', () => {
  renderUi(<ErrorState what="The flowchart could not be loaded" fault="us" onRetry={() => {}} />);
  expect(screen.getByRole('alert')).toHaveTextContent('The flowchart could not be loaded');
  expect(screen.getByRole('alert')).toHaveTextContent('This is a problem on our side, not yours.');
});
it.each([
  ['network', 'Your device seems to be offline. Check your connection.'],
  ['source', 'animoAPI, where the course data comes from, did not answer.'],
  ['you', 'Check the details below and try again.'],
] as const)('[B2] fault "%s" reads "%s"', (fault, text) => {
  renderUi(<ErrorState what="Loading failed" fault={fault} onRetry={() => {}} />);
  expect(screen.getByText(text)).toBeVisible();
});
it('[B3] a double click on Try again sends one request', async () => {
  const retry = vi.fn(() => deferred<void>().promise);
  const { user } = renderUi(<ErrorState what="Loading failed" fault="us" onRetry={retry} />);
  await user.dblClick(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
it('[B4] the error ID can be copied, and it says when it has been', async () => {
  const { user } = renderUi(<ErrorState what="Loading failed" fault="us" errorId="af-7Q2" onRetry={() => {}} />);
  expect(screen.queryByText('Copied')).toBe(null);
  await user.click(screen.getByRole('button', { name: 'Copy error ID af-7Q2' }));
  expect(await navigator.clipboard.readText()).toBe('af-7Q2');
  expect(await screen.findByText('Copied')).toBeVisible();
});
it('[B5] without an error ID there is nothing to copy', () => {
  renderUi(<ErrorState what="Loading failed" fault="us" onRetry={() => {}} />);
  expect(screen.getAllByRole('button')).toHaveLength(1);
});
it('[B6] too many requests asks for a moment, and blames nobody', () => {
  renderUi(<ErrorState what="Loading failed" fault="busy" onRetry={() => {}} />);
  expect(screen.getByText('animoAPI is getting many requests. Wait a minute, then try again.')).toBeVisible();
});
