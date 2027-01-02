import { widthOf } from './widths';

/** Cuts a word that is wider than the line. */
function chop(word: string, width: number, size: number, bold: boolean): string[] {
  const parts: string[] = [];
  let part = '';
  for (const letter of word) {
    if (part && widthOf(part + letter, size, bold) > width) {
      parts.push(part);
      part = '';
    }
    part += letter;
  }
  return part ? [...parts, part] : parts;
}

/** Breaks a text into lines: after spaces and slashes, and inside a word only when it is wider than the line. */
export function wrap(text: string, width: number, size: number, bold = false): string[] {
  const lines: string[] = [];
  let line = '';
  let used = 0; // the width of the line, so that no letter is measured twice
  for (const word of text.split(/(?<=[ /])/)) {
    const visible = widthOf(word.trimEnd(), size, bold);
    if (used + visible <= width) {
      line += word;
      used += widthOf(word, size, bold);
      continue;
    }
    if (line) lines.push(line.trimEnd());
    const parts = visible <= width ? [word] : chop(word, width, size, bold);
    line = parts.pop() ?? '';
    used = widthOf(line, size, bold);
    lines.push(...parts);
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

/** At most this many lines, with the rest cut off. */
export function clamp(lines: string[], most: number, width: number, size: number, bold = false): string[] {
  if (lines.length <= most) return lines;
  let last = lines[most - 1] ?? '';
  while (last && widthOf(`${last}…`, size, bold) > width) last = last.slice(0, -1);
  return [...lines.slice(0, most - 1), `${last}…`];
}
