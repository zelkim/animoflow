import { expect, it } from 'vitest';
import { sniff } from './source';

const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

it.each([
  ['%PDF-1.7', 'application/pdf'],
  ['\x89PNG\r\n\x1a\n....', 'image/png'],
  ['\xff\xd8\xff\xe0....', 'image/jpeg'],
  ['RIFF....WEBPVP8 ', 'image/webp'],
  ['RIFF....WAVEfmt ', null],
  ['....    WEBP', null],
  ['%PDX-1.7', null],
  ['<html>%PDF-', null],
  ['', null],
])('[B1] a file that starts with %j is %s', (start, type) => {
  expect(sniff(bytes(start))).toBe(type);
});
