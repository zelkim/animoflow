import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { CourseBox } from './CourseBox';

it('[B1] can lead to a course, read out with its name and units', () => {
  renderUi(<CourseBox code="CCPROG1" title="Programming" units={3} href="/course?code=CCPROG1" />);
  expect(screen.getByRole('link', { name: 'CCPROG1, Programming, 3 units' })).toHaveAttribute('href', '/course?code=CCPROG1');
});
it('[B2] units that are not known are left out, and not called "not set"', () => {
  const { container } = renderUi(<CourseBox code="CCPROG1" href="/x" />);
  expect(screen.getByRole('link', { name: 'CCPROG1' })).toBeVisible();
  expect(container.textContent).not.toMatch(/not set|unit/);
});
