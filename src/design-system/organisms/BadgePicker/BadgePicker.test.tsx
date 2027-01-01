import { expect, it, vi } from 'vitest';
import { renderUi, screen, within } from '@tests/render';
import { BadgePicker, type BadgeOption } from './BadgePicker';

const options: BadgeOption[] = [{ value: '4.0', name: '4.0', short: '4.0', color: 'lime' }, { value: 'P', name: 'Passed', short: 'P', color: 'lime' }, { value: 'IP', name: 'Taking now', color: 'blue' }];
const draw = (value: string | null, onChange = vi.fn()) => ({ onChange, ...renderUi(<BadgePicker label="Grade for CCPROG1" hideLabel value={value} options={options} onChange={onChange} />) });

it('[B1] without a value it is a plus button that says there is none', () => {
  draw(null);
  expect(screen.getByRole('button', { name: 'Grade for CCPROG1, none' })).toHaveTextContent('');
});
it('[B2] shows the short form and is named in full', () => {
  draw('P');
  expect(screen.getByRole('button', { name: 'Grade for CCPROG1, Passed' })).toHaveTextContent(/^P$/);
});
it('[B3] what has no short form shows a spinner', () => {
  const { container } = draw('IP');
  expect(screen.getByRole('button', { name: 'Grade for CCPROG1, Taking now' })).toHaveTextContent('');
  expect(container.querySelectorAll('.animate-spin')).toHaveLength(1);
});
it('[B4] picking a badge reports it and closes the popover', async () => {
  const { user, onChange } = draw(null);
  await user.click(screen.getByRole('button'));
  const popover = await screen.findByRole('dialog', { name: 'Grade for CCPROG1' });
  expect(within(popover).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['4.0', 'Passed', 'Taking now']);
  await user.click(within(popover).getByRole('button', { name: 'Passed' }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith('P');
  expect(screen.queryByRole('dialog')).toBe(null);
});
it('[B5] the chosen badge is marked, and Clear selection takes it back', async () => {
  const { user, onChange } = draw('4.0');
  await user.click(screen.getByRole('button'));
  expect((await screen.findByRole('button', { name: '4.0' })).getAttribute('aria-pressed')).toBe('true');
  await user.click(screen.getByRole('button', { name: 'Clear selection' }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
  expect(screen.queryByRole('dialog')).toBe(null);
});
