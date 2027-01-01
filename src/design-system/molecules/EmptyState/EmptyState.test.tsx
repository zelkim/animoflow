import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { EmptyState } from './EmptyState';

it('[B1] on first use, it says what goes there and offers the next step', async () => {
  const create = vi.fn();
  const { user } = renderUi(
    <EmptyState reason="first-use" icon="layers" title="No versions yet" body="Your own copies of a flowchart are kept here." action={{ label: 'Pick a program', onClick: create }} />,
  );
  expect(screen.getByRole('heading', { name: 'No versions yet' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Pick a program' }));
  expect(create).toHaveBeenCalledTimes(1);
});
it('[B2] when a search finds nothing, it repeats the search and offers to clear it', async () => {
  const clear = vi.fn();
  const { user } = renderUi(<EmptyState reason="no-results" things="programs" query="BSXX" onClear={clear} />);
  expect(screen.getByRole('heading')).toHaveTextContent('No programs match “BSXX”');
  expect(screen.getByText('Check the spelling, or search for something shorter.')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(clear).toHaveBeenCalledTimes(1);
});
it('[B3] when everything is done, it says so and asks for nothing', () => {
  renderUi(<EmptyState reason="all-done" icon="check" title="All caught up" body="Every submission has been reviewed." />);
  expect(screen.getByRole('heading', { name: 'All caught up' })).toBeVisible();
  expect(screen.getByText('Every submission has been reviewed.')).toBeVisible();
  expect(screen.queryByRole('button')).toBe(null);
});
