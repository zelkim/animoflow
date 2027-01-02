import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Notice } from './Notice';

it('[B1] a problem is announced at once', () => {
  renderUi(<Notice tone="danger" title="Could not refresh">Showing what loaded earlier.</Notice>);
  expect(screen.getByRole('alert')).toHaveTextContent('Could not refreshShowing what loaded earlier.');
});
it('[B2] information waits for a pause', () => {
  renderUi(<Notice title="Source is incomplete" />);
  expect(screen.getByRole('status')).toHaveTextContent('Source is incomplete');
});
it.each(['info', 'success', 'warning', 'danger'] as const)('[B3] a %s notice has an icon, so color is not the only sign', (tone) => {
  const { container } = renderUi(<Notice tone={tone} title="Saved" />);
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});
it('[B4] its action can be used', () => {
  renderUi(<Notice title="Refresh failed" action={<button type="button">Try again</button>} />);
  expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
});
it('[B5] can be dismissed only when someone listens', async () => {
  const dismiss = vi.fn();
  const { user, rerender } = renderUi(<Notice title="Borrowed" onDismiss={dismiss} />);
  await user.click(screen.getByRole('button', { name: 'Dismiss' }));
  expect(dismiss).toHaveBeenCalledTimes(1);
  rerender(<Notice title="Borrowed" />);
  expect(screen.queryByRole('button')).toBe(null);
});
