import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { ColorPicker } from './ColorPicker';

it('[B1] offers eight named colors and none, and marks the chosen one', () => {
  renderUi(<ColorPicker label="Color" value="blue" onChange={() => {}} />);
  expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-label'))).toEqual(['None', 'Red', 'Orange', 'Yellow', 'Lime', 'Teal', 'Blue', 'Violet', 'Pink']);
  expect(screen.getByRole('radio', { name: 'Blue' })).toBeChecked();
});
it('[B2] reports the chosen color, and null for none', async () => {
  const change = vi.fn();
  const { user } = renderUi(<ColorPicker label="Color" value="blue" onChange={change} />);
  await user.click(screen.getByRole('radio', { name: 'Red' }));
  await user.click(screen.getByRole('radio', { name: 'None' }));
  expect(change.mock.calls).toEqual([['red'], [null]]);
});
it('[B3] is one group with a name', () => {
  renderUi(<ColorPicker label="Color" value={null} onChange={() => {}} />);
  expect(screen.getByRole('radiogroup', { name: 'Color' })).toBeVisible();
  expect(screen.getByRole('radio', { name: 'None' })).toBeChecked();
});
