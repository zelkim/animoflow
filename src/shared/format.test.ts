import { describe, expect, it } from 'vitest';
import { describeUnits, formatUnits, plural } from './format';

describe('plural', () => {
  it.each([
    [0, 'No courses'],
    [1, '1 course'],
    [2, '2 courses'],
    [1240, '1,240 courses'],
  ])('[B1] %i is written as "%s"', (count, text) => {
    expect(plural(count, 'course', 'courses')).toBe(text);
  });
});

describe('units', () => {
  it('[B4] are academic unless told otherwise', () => {
    expect(formatUnits(3)).toBe('3');
    expect(describeUnits(3)).toBe('3 units');
  });
  it.each([
    [3, false, '3'],
    [1.5, false, '1.5'],
    [0, false, '0'],
    [3, true, '(3)'],
    [null, false, 'not set'],
    [Number.NaN, false, 'not set'],
  ])('[B2] %s units (non-academic: %s) shows "%s"', (units, nonAcademic, text) => {
    expect(formatUnits(units, nonAcademic)).toBe(text);
  });
  it.each([
    [3, false, '3 units'],
    [1, false, '1 unit'],
    [0, false, '0 units'],
    [3, true, '3 non-academic units'],
    [1, true, '1 non-academic unit'],
    [null, false, 'units not set'],
  ])('[B3] %s units (non-academic: %s) is read aloud as "%s"', (units, nonAcademic, text) => {
    expect(describeUnits(units, nonAcademic)).toBe(text);
  });
});
