import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Select } from './Select';

const options = [{ value: '123', label: 'ID 123' }, { value: '124', label: 'ID 124' }];

it('[B1] reports the value of the chosen option', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Select label="ID number" value="123" options={options} onChange={change} />);
  await user.selectOptions(screen.getByRole('combobox', { name: 'ID number' }), 'ID 124');
  expect(change).toHaveBeenCalledExactlyOnceWith('124');
});
it('[B2] with nothing chosen, it asks for a choice that cannot itself be chosen', () => {
  renderUi(<Select label="ID number" value={null} placeholder="Choose an ID" options={options} onChange={() => {}} />);
  expect(screen.getByRole('combobox')).toHaveDisplayValue('Choose an ID');
  expect(screen.getByRole('option', { name: 'Choose an ID' })).toBeDisabled();
});
it('[B3] once something is chosen, the request to choose is gone', () => {
  renderUi(<Select label="ID number" value="123" placeholder="Choose an ID" options={options} onChange={() => {}} />);
  expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['ID 123', 'ID 124']);
});
