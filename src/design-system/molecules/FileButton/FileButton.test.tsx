import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { FileButton } from './FileButton';

it('[B1] hands over the chosen file, and the same file can be chosen again', async () => {
  const open = vi.fn();
  const { user } = renderUi(<FileButton accept=".json" onFile={open}>Open a file</FileButton>);
  const file = new File(['{}'], 'mine.json');
  const input = screen.getByLabelText('Open a file');
  await user.upload(input, file);
  await user.upload(input, file);
  expect(open.mock.calls).toEqual([[file], [file]]);
});
