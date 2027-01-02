import type { Page, Shape } from '../src/flowchart/document';
import { widthOf } from '../src/flowchart/document/widths';

type Of<K extends Shape['kind']> = Extract<Shape, { kind: K }>;
export const only = <K extends Shape['kind']>(page: Page, kind: K) => page.shapes.filter((s): s is Of<K> => s.kind === kind);
/** Where a text really is, whatever it is aligned to. */
export const spot = (t: Of<'text'>) => {
  const width = widthOf(t.text, t.size, t.bold);
  const left = t.align === 'left' ? t.x : t.align === 'right' ? t.x - width : t.x - width / 2;
  return { left, right: left + width, top: t.y - 0.72 * t.size, bottom: t.y };
};
export const say = (page: Page, text: string) => only(page, 'text').find((t) => t.text === text);
/** The boxes of courses. Bands, stripes and tinted rows have no outline. */
export const courseBoxes = (page: Page) => only(page, 'box').filter((b) => b.stroke);
