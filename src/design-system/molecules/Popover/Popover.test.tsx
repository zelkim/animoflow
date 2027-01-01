import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Button } from '../../atoms/Button';
import { Popover } from './Popover';

const example = <Popover trigger={<Button>Create</Button>} title="New flowchart">{(close) => <Button onClick={close}>Pick this</Button>}</Popover>;

it('[B1] opens from its button, named by its title', async () => {
  const { user } = renderUi(example);
  expect(screen.queryByRole('dialog')).toBe(null);
  await user.click(screen.getByRole('button', { name: 'Create' }));
  expect(await screen.findByRole('dialog', { name: 'New flowchart' })).toBeVisible();
});
it('[B2] closes when its content says so, and the button has focus again', async () => {
  const { user } = renderUi(example);
  await user.click(screen.getByRole('button', { name: 'Create' }));
  await user.click(await screen.findByRole('button', { name: 'Pick this' }));
  expect(screen.queryByRole('dialog')).toBe(null);
  expect(screen.getByRole('button', { name: 'Create' })).toHaveFocus();
});
it('[B3] Escape closes it', async () => {
  const { user } = renderUi(example);
  await user.click(screen.getByRole('button', { name: 'Create' }));
  await screen.findByRole('dialog');
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBe(null);
});
