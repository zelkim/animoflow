import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, fireEvent, renderUi, screen } from '@tests/render';
import { DataRegion, type DataRegionProps } from './DataRegion';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

const region = (props: Partial<DataRegionProps<string[]>>) => (
  <DataRegion<string[]> label="Programs" data={null} onRetry={() => {}} skeleton={<p>skeleton</p>} empty={<p>nothing here</p>} {...props}>
    {(rows) => <p>{rows.join(', ')}</p>}
  </DataRegion>
);
const FAILED = { what: 'The programs could not be loaded', fault: 'us' } as const;

it('[B1] null means loading: the skeleton shows and the empty message never does', () => {
  renderUi(region({ data: null }));
  wait(500);
  expect(screen.getByText('skeleton')).toBeVisible();
  expect(screen.queryByText('nothing here')).toBe(null);
});
it('[B2] an empty list means empty: the empty message shows at once', () => {
  renderUi(region({ data: [] }));
  expect(screen.getByText('nothing here')).toBeVisible();
  expect(screen.queryByText('skeleton')).toBe(null);
});
it('[B3] a load that finishes at 499 ms never shows the skeleton', () => {
  const { rerender } = renderUi(region({}));
  wait(499);
  expect(screen.queryByText('skeleton')).toBe(null);
  rerender(region({ data: ['BSA'] }));
  expect(screen.getByText('BSA')).toBeVisible();
  wait(1000);
  expect(screen.queryByText('skeleton')).toBe(null);
});
it('[B4] a skeleton that appeared stays for 200 ms, even if data arrives sooner', () => {
  const { rerender } = renderUi(region({}));
  wait(500);
  rerender(region({ data: ['BSA'] }));
  wait(199);
  expect(screen.getByText('skeleton')).toBeVisible();
  expect(screen.queryByText('BSA')).toBe(null);
  wait(1);
  expect(screen.queryByText('skeleton')).toBe(null);
  expect(screen.getByText('BSA')).toBeVisible();
});
it('[B5] during a refresh, the rows stay and the region is announced as busy', () => {
  renderUi(region({ data: ['BSA'], refreshing: true }));
  wait(1000);
  expect(screen.getByText('BSA')).toBeVisible();
  expect(screen.queryByText('skeleton')).toBe(null);
  expect(screen.getByRole('region', { name: 'Programs' })).toHaveAttribute('aria-busy', 'true');
});
it('[B6] a failed refresh keeps the rows and adds the error', () => {
  renderUi(region({ data: ['BSA'], error: FAILED }));
  expect(screen.getByText('BSA')).toBeVisible();
  expect(screen.getByRole('alert')).toHaveTextContent('The programs could not be loaded');
  expect(screen.getByRole('alert')).toHaveTextContent('Showing what loaded earlier.');
});
it('[B7] a failed first load shows the error, never the empty message', () => {
  renderUi(region({ error: FAILED }));
  expect(screen.getByRole('alert')).toHaveTextContent('The programs could not be loaded');
  expect(screen.queryByText('nothing here')).toBe(null);
});
it.each([
  ['first load', null],
  ['refresh', ['BSA']],
])('[B8] after a failed %s, Try again retries', (_name, data) => {
  const retry = vi.fn();
  renderUi(region({ data, error: FAILED, onRetry: retry }));
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
it('[B9] data that is not a list can say when it is empty', () => {
  renderUi(
    <DataRegion label="Chart" data={{ courses: 0 }} isEmpty={(d) => d.courses === 0} onRetry={() => {}} skeleton="s" empty={<p>no courses yet</p>}>
      {() => <p>chart</p>}
    </DataRegion>,
  );
  expect(screen.getByText('no courses yet')).toBeVisible();
  expect(screen.queryByText('chart')).toBe(null);
});
it('[B10] once loaded, the region is not busy', () => {
  renderUi(region({ data: ['BSA'] }));
  expect(screen.getByRole('region', { name: 'Programs' })).toHaveAttribute('aria-busy', 'false');
});
