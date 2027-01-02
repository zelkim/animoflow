import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { TextArea } from './TextArea';

it('[B1] reports what was typed', async () => {
  const change = vi.fn();
  const { user } = renderUi(<TextArea label="Note" value="H" onChange={change} />);
  await user.type(screen.getByRole('textbox', { name: 'Note' }), 'i');
  expect(change).toHaveBeenCalledExactlyOnceWith('Hi');
});
it('[B2] an invalid text area is announced as invalid', () => {
  renderUi(<TextArea label="Note" value="" onChange={() => {}} invalid />);
  expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
});
