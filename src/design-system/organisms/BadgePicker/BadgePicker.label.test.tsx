import { expect, it, vi } from 'vitest';
import { renderUi, screen, within } from '@tests/render';
import { BadgePicker, type BadgeOption } from './BadgePicker';

const options: BadgeOption[] = [{ value: '4.0', name: '4.0', short: '4.0', color: 'lime' }, { value: 'P', name: 'Passed', short: 'P', color: 'lime' }, { value: 'IP', name: 'Taking now', color: 'blue' }];
const open = async (value: string | null) => {
  const { user } = renderUi(<BadgePicker label="Grade" hideLabel value={value} options={options} onChange={vi.fn()} />);
  await user.click(screen.getByRole('button'));
  return screen.findByRole('dialog', { name: 'Grade' });
};

it('[B1] shows its label, unless something beside it already does', () => {
  const picker = (hideLabel?: boolean) => <BadgePicker label="Grade" {...(hideLabel && { hideLabel })} value={null} options={options} onChange={vi.fn()} />;
  const { rerender } = renderUi(picker());
  expect(screen.getByText('Grade')).toBeVisible();
  rerender(picker(true));
  expect(screen.queryByText('Grade')).toBe(null);
});
it('[B2] only the chosen badge is marked as chosen', async () => {
  const popover = await open('P');
  expect(within(popover).getAllByRole('button', { pressed: true }).map((b) => b.getAttribute('aria-label'))).toEqual(['Passed']);
});
it('[B3] only the badge without a short form has a spinner', async () => {
  const popover = await open(null);
  expect([...popover.querySelectorAll('button')].filter((b) => b.querySelector('.animate-spin')).map((b) => b.getAttribute('aria-label'))).toEqual(['Taking now']);
});
it('[B4] without a grade there is nothing to clear', async () => {
  const popover = await open(null);
  expect(within(popover).queryByRole('button', { name: 'Clear selection' })).toBe(null);
});
