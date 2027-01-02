import { expect, it, vi } from 'vitest';
import { act, deferred, renderUi, screen } from '@tests/render';
import { Button } from './Button';

it('[B1] a double click on a slow action sends one request', async () => {
  const request = deferred<void>();
  const save = vi.fn(() => request.promise);
  const { user } = renderUi(<Button onClick={save}>Save</Button>);
  await user.dblClick(screen.getByRole('button'));
  expect(save).toHaveBeenCalledTimes(1);
});
it('[B2] while an action runs, the label stays and the button is announced as busy', async () => {
  const { user } = renderUi(<Button onClick={() => deferred<void>().promise}>Save</Button>);
  await user.click(screen.getByRole('button'));
  const button = screen.getByRole('button', { name: 'Save' });
  expect(button).toHaveAttribute('aria-busy', 'true');
  expect(button).toHaveAttribute('aria-disabled', 'true');
});
it('[B3] when the action finishes, the button can be used again', async () => {
  const request = deferred<void>();
  const save = vi.fn(() => request.promise);
  const { user } = renderUi(<Button onClick={save}>Save</Button>);
  await user.click(screen.getByRole('button'));
  await act(async () => request.resolve());
  await user.click(screen.getByRole('button'));
  expect(save).toHaveBeenCalledTimes(2);
});
it('[B4] when the action fails, the button can be used again', async () => {
  const request = deferred<void>();
  const save = vi.fn(() => request.promise.catch(() => undefined));
  const { user } = renderUi(<Button onClick={save}>Save</Button>);
  await user.click(screen.getByRole('button'));
  await act(async () => request.reject(new Error('offline')));
  expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
});
it('[B5] a pending submit button does not submit its form again', async () => {
  const submit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
  const { user } = renderUi(<form onSubmit={submit}><Button type="submit" pending>Save</Button></form>);
  await user.click(screen.getByRole('button'));
  expect(submit).toHaveBeenCalledTimes(0);
});
it('[B6] a disabled button does nothing when clicked', async () => {
  const save = vi.fn();
  const { user } = renderUi(<Button disabled onClick={save}>Save</Button>);
  await user.click(screen.getByRole('button'));
  expect(save).toHaveBeenCalledTimes(0);
});
it('[B7] inside a form, it does not submit unless asked to', async () => {
  const submit = vi.fn((e: React.SyntheticEvent) => e.preventDefault());
  const { user } = renderUi(<form onSubmit={submit}><Button>Cancel</Button></form>);
  await user.click(screen.getByRole('button'));
  expect(submit).toHaveBeenCalledTimes(0);
});
it('[B8] Enter runs the action', async () => {
  const save = vi.fn();
  const { user } = renderUi(<Button onClick={save}>Save</Button>);
  await user.tab();
  await user.keyboard('{Enter}');
  expect(save).toHaveBeenCalledTimes(1);
});
it('[B9] an action that finishes at once can be repeated at once', async () => {
  const add = vi.fn();
  const { user } = renderUi(<Button onClick={add}>Add a course</Button>);
  expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
  await user.dblClick(screen.getByRole('button'));
  expect(add).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
});
