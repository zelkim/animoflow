import { useState } from 'react';
import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Button } from '../../atoms/Button';
import { Dialog } from './Dialog';

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Share</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Share this version" description="Anyone with the link can open a copy." actions={<Button>Done</Button>}>
        <Button>Copy link</Button>
      </Dialog>
    </>
  );
}

it('[B1] opens with its title and description announced', async () => {
  const { user } = renderUi(<Example />);
  await user.click(screen.getByRole('button', { name: 'Share' }));
  expect(await screen.findByRole('dialog', { name: 'Share this version' })).toHaveAccessibleDescription('Anyone with the link can open a copy.');
  expect(screen.getByRole('button', { name: 'Done' })).toBeVisible();
});
it('[B2] Escape closes it and returns to the button that opened it', async () => {
  const { user } = renderUi(<Example />);
  await user.click(screen.getByRole('button', { name: 'Share' }));
  await screen.findByRole('dialog');
  await user.keyboard('{Escape}');
  expect(await screen.findByRole('button', { name: 'Share' })).toHaveFocus();
  expect(screen.queryByRole('dialog')).toBe(null);
});
it('[B3] the Close button closes it', async () => {
  const { user } = renderUi(<Example />);
  await user.click(screen.getByRole('button', { name: 'Share' }));
  await user.click(await screen.findByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBe(null);
});
it('[B4] can show something beside its content, such as a preview', () => {
  renderUi(<Dialog open onClose={() => {}} title="Export" description="Save it as a file." beside={<p>Two pages</p>}><Button>Paper</Button></Dialog>);
  expect(screen.getByRole('button', { name: 'Paper' })).toBeVisible();
  expect(screen.getByText('Two pages')).toBeVisible();
});
