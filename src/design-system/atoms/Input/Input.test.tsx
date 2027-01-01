import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Input } from './Input';

it('[B1] reports what was typed', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Input label="Code" value="CC" onChange={change} />);
  await user.type(screen.getByRole('textbox', { name: 'Code' }), 'P');
  expect(change).toHaveBeenCalledExactlyOnceWith('CCP');
});
it('[B2] an invalid input is announced as invalid', () => {
  renderUi(<Input label="Code" value="" onChange={() => {}} invalid />);
  expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
});
