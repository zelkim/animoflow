import { expect, it, vi } from 'vitest';
import { act, deferred, renderUi, screen } from '@tests/render';
import { useResource } from './useResource';

function Show({ load, name }: { load: (s: AbortSignal) => Promise<string>; name: string }) {
  const { data, error, refreshing, retry } = useResource(load, name);
  return <button type="button" onClick={retry}>{`${data} | ${error?.message ?? 'ok'} | ${refreshing ? 'busy' : 'idle'}`}</button>;
}
const text = () => screen.getByRole('button').textContent;

it('[B1] goes from null to the data', async () => {
  const request = deferred<string>();
  renderUi(<Show name="a" load={() => request.promise} />);
  expect(text()).toBe('null | ok | idle');
  await act(async () => request.resolve('BSA'));
  expect(text()).toBe('BSA | ok | idle');
});
it('[B2] a failure is an error, and never looks like empty data', async () => {
  renderUi(<Show name="a" load={async () => { throw new Error('offline'); }} />);
  await act(async () => {});
  expect(text()).toBe('null | offline | idle');
});
it('[B3] trying again clears the error once the data arrives', async () => {
  const load = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('BSA');
  const { user } = renderUi(<Show name="a" load={load} />);
  await act(async () => {});
  await user.click(screen.getByRole('button'));
  expect(text()).toBe('BSA | ok | idle');
});
it('[B4] asking for something else drops the old answer, even if it arrives last', async () => {
  const [slow, quick] = [deferred<string>(), deferred<string>()];
  const load = vi.fn<(s: AbortSignal) => Promise<string>>().mockReturnValueOnce(slow.promise).mockReturnValueOnce(quick.promise);
  const { rerender } = renderUi(<Show name="a" load={load} />);
  rerender(<Show name="b" load={load} />);
  await act(async () => quick.resolve('B'));
  await act(async () => slow.resolve('A'));
  expect(text()).toBe('B | ok | idle');
  expect(load.mock.calls[0]?.[0].aborted).toBe(true);
});
