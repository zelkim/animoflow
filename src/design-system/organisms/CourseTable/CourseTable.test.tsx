import { expect, it, vi } from 'vitest';
import { renderUi, screen, within } from '@tests/render';
import { CourseTable } from './CourseTable';

const rows = [
  { id: 'a', code: 'CCPROG2', title: 'Programming', units: 3, requisites: 'h: CCPROG1', color: 'blue' as const, comment: 'With Ana' },
  { id: 'b', code: 'NSTP-01', title: 'Training', units: 3, nonAcademic: true },
  { id: 'c', code: 'ODD', title: '', units: null },
];
const texts = (row: HTMLElement) => within(row).getAllByRole('cell').map((c) => c.textContent);

it('[B1] is a table named after its term, with a header for every column', () => {
  renderUi(<CourseTable title="Term 2" rows={rows} total="3(3)" />);
  expect(screen.getByRole('table', { name: 'Term 2' })).toBeVisible();
  expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Code', 'Course', 'Units']);
});
it('[B2] writes units as printed, and says so when they or a title are missing', () => {
  renderUi(<CourseTable title="Term 2" rows={rows} />);
  const [, second, third] = screen.getAllByRole('row').slice(1);
  if (!second || !third) throw new Error('rows are missing');
  expect([texts(second).at(-1), texts(third)]).toEqual(['(3)', ['No title', 'not set']]);
});
it('[B3] shows the total only when there is one', () => {
  const { rerender } = renderUi(<CourseTable title="Term 2" rows={rows} total="3(3)" />);
  expect(screen.getByRole('row', { name: 'Total 3(3)' })).toBeVisible();
  rerender(<CourseTable title="Term 2" rows={rows} />);
  expect(screen.queryByRole('row', { name: /Total/ })).toBe(null);
});
it('[B4] a course can be picked by its code, and the picked one is marked', async () => {
  const pick = vi.fn();
  const { user } = renderUi(<CourseTable title="Term 2" rows={rows} selected="b" onSelect={pick} />);
  await user.click(screen.getByRole('button', { name: 'CCPROG2' }));
  expect(pick).toHaveBeenCalledExactlyOnceWith('a');
  expect(screen.getByRole('button', { name: 'NSTP-01' })).toHaveAttribute('aria-pressed', 'true');
});
it('[B5] a color and a note are also said in words', () => {
  renderUi(<CourseTable title="Term 2" rows={rows} />);
  expect(screen.getByRole('row', { name: /blue/ })).toHaveTextContent('With Ana');
});
it('[B6] one more column has a header, a cell per course and its own total', () => {
  renderUi(<CourseTable title="Term 2" rows={rows} total="3(3)" extra={{ title: 'Grade', cell: (id) => `grade ${id}`, total: '3.50' }} />);
  expect(screen.getByRole('columnheader', { name: 'Grade' })).toBeVisible();
  expect(screen.getByRole('cell', { name: 'grade b' })).toBeVisible();
  expect(screen.getByRole('row', { name: 'Total 3(3) 3.50' })).toBeVisible();
});
