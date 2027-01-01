import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { CourseBox } from './CourseBox';

it('[B1] shows the code and its units', () => {
  renderUi(<CourseBox code="CCPROG1" units={3} />);
  expect(screen.getByText('CCPROG1')).toBeVisible();
  expect(screen.getByText('3')).toBeVisible();
});
it('[B2] units the checklist does not print show "not set"', () => {
  renderUi(<CourseBox code="STELEC1" units={null} />);
  expect(screen.getByText('not set')).toBeVisible();
});
it('[B3] non-academic units are in parentheses', () => {
  renderUi(<CourseBox code="NSTP-01" units={3} nonAcademic />);
  expect(screen.getByText('(3)')).toBeVisible();
});
it('[B4] when it can be chosen, it is a button that reads out the whole course', async () => {
  const select = vi.fn();
  const { user } = renderUi(<CourseBox code="LBYARCH" title="Computer Organization Laboratory" units={1} onSelect={select} />);
  await user.click(screen.getByRole('button', { name: 'LBYARCH, Computer Organization Laboratory, 1 unit' }));
  expect(select).toHaveBeenCalledTimes(1);
});
it('[B5] a chosen course is announced as pressed', () => {
  renderUi(<CourseBox code="CCPROG1" units={3} selected onSelect={() => {}} />);
  expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
});
it('[B6] a printed requirement is part of what is read out and is marked on the box', () => {
  const { container } = renderUi(<CourseBox code="PRCACTY" units={6} note="CGPA of 2.0" onSelect={() => {}} />);
  expect(screen.getByRole('button', { name: 'PRCACTY, 6 units, CGPA of 2.0' })).toBeVisible();
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});
it('[B7] when it cannot be chosen, it is not a button and a note still marks it', () => {
  const { container } = renderUi(<CourseBox code="CCPROG1" units={3} />);
  expect(screen.queryByRole('button')).toBe(null);
  expect(container.querySelectorAll('svg')).toHaveLength(0);
});
it('[B8] a course nobody chose is announced as not pressed', () => {
  renderUi(<CourseBox code="CCPROG1" units={3} onSelect={() => {}} />);
  expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
});
it('[B9] tells the canvas when the keyboard reaches it', async () => {
  const focus = vi.fn();
  const { user } = renderUi(<CourseBox code="CCPROG1" units={3} onSelect={() => {}} onFocus={focus} />);
  await user.tab();
  expect(focus).toHaveBeenCalledTimes(1);
});
it('[B10] reads out its color and the personal note, and marks the note', () => {
  const { container } = renderUi(<CourseBox code="CCPROG1" units={3} color="blue" comment="Retake with Ana" onSelect={() => {}} />);
  expect(screen.getByRole('button', { name: 'CCPROG1, 3 units, blue, note: Retake with Ana' })).toBeVisible();
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});
