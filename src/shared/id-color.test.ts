import { expect, it } from 'vitest';
import { colorOfId } from './id-color';

it('[B1] an ID number always has the same color', () => {
  expect(['115', '123', '126'].map(colorOfId)).toEqual(['yellow', 'yellow', 'blue']);
});
it('[B2] neighbors never share a color, and eight in a row are all different', () => {
  const colors = Array.from({ length: 30 }, (_, i) => String(colorOfId(String(110 + i))));
  expect(colors.every((_, i) => new Set(colors.slice(i, i + 8)).size === Math.min(8, colors.length - i))).toBe(true);
});
