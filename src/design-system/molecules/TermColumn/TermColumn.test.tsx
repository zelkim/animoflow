import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { TermColumn } from './TermColumn';

it('[B1] names the term, its school year and its units', () => {
  renderUi(<TermColumn term={2} academicYear="2023-2024" units={17} count={6} />);
  expect(screen.getByText('Term 2')).toBeVisible();
  expect(screen.getByText('2023-2024')).toBeVisible();
  expect(screen.getByText('17 units')).toBeVisible();
});
it('[B2] the first term of a year also names the year', () => {
  renderUi(<TermColumn year={3} term={1} academicYear="2025-2026" units={1} count={1} />);
  expect(screen.getByRole('heading', { name: 'Year 3' })).toBeVisible();
  expect(screen.getByText('1 unit')).toBeVisible();
});
it('[B3] a term the checklist leaves blank says so, instead of showing zero units', () => {
  renderUi(<TermColumn term={3} academicYear={null} units={0} count={0} />);
  expect(screen.getByText('No courses')).toBeVisible();
  expect(screen.queryByText(/unit/)).toBe(null);
});
it('[B4] shows non-academic units in parentheses, as printed, and reads them out in words', () => {
  renderUi(<TermColumn term={2} academicYear={null} units={17} nonAcademicUnits={3} count={8} />);
  expect(screen.getByText('17(3) units')).toBeVisible();
  expect(screen.getByText('17 units, plus 3 non-academic units')).toBeInTheDocument();
});
