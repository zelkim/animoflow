import { expect, it } from 'vitest';
import { clamp, wrap } from './text';
import { widthOf } from './widths';

const room = (text: string) => widthOf(text, 10, false) + 0.01;

it('[I1] breaks between words, as late as it can', () => {
  expect(wrap('one two three', room('one two'), 10)).toEqual(['one two', 'three']);
  expect(wrap('one two three', room('one two three'), 10)).toEqual(['one two three']);
});
it('[I2] breaks after a slash and keeps it', () => {
  expect(wrap('AB/CD/EF', room('AB/CD/'), 10)).toEqual(['AB/CD/', 'EF']);
});
it('[I3] cuts a word only when it is wider than the line, and goes on with the rest', () => {
  expect(wrap('aaaaaa b', room('aaaa'), 10)).toEqual(['aaaa', 'aa b']);
  expect(wrap('x aaaaaa', room('aaaa'), 10)).toEqual(['x', 'aaaa', 'aa']);
});
it('[I4] bold letters are wider, so they break sooner', () => {
  expect([wrap('mmm mmm', room('mmm mmm'), 10).length, wrap('mmm mmm', room('mmm mmm'), 10, true).length]).toEqual([1, 2]);
});
it('[I5] nothing to write is no line', () => {
  expect([wrap('', 50, 10), wrap('   ', 50, 10)]).toEqual([[], []]);
});
it('[I6] keeps the lines that are allowed, and ends the last one with dots that fit', () => {
  expect(clamp(['one', 'two'], 2, 50, 10)).toEqual(['one', 'two']);
  expect(clamp(['one', 'two', 'three'], 2, 100, 10)).toEqual(['one', 'two…']);
  expect(clamp(['aaaa', 'aaaa', 'aaaa'], 2, room('aaa…'), 10)).toEqual(['aaaa', 'aaa…']);
});
