import type { Ink } from './palette';
import { PAPERS, type Page, type Paper, type Shape } from './types';
import { printable } from './widths';

type Text = Extract<Shape, { kind: 'text' }>;

/** One page that is being drawn. */
export class Sheet implements Page {
  readonly width: number;
  readonly height: number;
  readonly shapes: Shape[] = [];

  constructor(paper: Paper) {
    this.width = PAPERS[paper].width;
    this.height = PAPERS[paper].height;
  }
  text(text: string, x: number, y: number, { size = 7, bold = false, color = 'ink', align = 'left' }: Partial<Omit<Text, 'kind' | 'x' | 'y' | 'text'>> = {}) {
    if (text) this.shapes.push({ kind: 'text', text: printable(text), x, y, size, bold, color, align });
  }
  box(x: number, y: number, width: number, height: number, look: { fill?: Ink; stroke?: Ink; radius?: number }) {
    this.shapes.push({ kind: 'box', x, y, width, height, ...look });
  }
  line(points: { x: number; y: number }[], width: number, color: Ink, dotted = false) {
    this.shapes.push({ kind: 'line', points, width, color, dotted });
  }
  /** An arrow head with its tip at x, y. */
  head(x: number, y: number, size: number, rightward: boolean) {
    const back = rightward ? x - size : x + size;
    this.shapes.push({ kind: 'head', color: 'wire', points: [{ x, y }, { x: back, y: y - size * 0.42 }, { x: back, y: y + size * 0.42 }] });
  }
}

/** Where the content of a page goes, between its header and its footer. */
export const MARGIN = 24;
export const TOP = 64;
/** Measured from the bottom of the page. */
export const BOTTOM = 52;
/** The line with the legend. */
export const LEGEND = 38;
