import type { Palette } from './palette';
import type { Page } from './types';
import { widthOf } from './widths';

/** The name the two font files get in the browser, so a page looks the same as the PDF. */
export const PAPER_FONT = 'Animo Paper';

/** Draws a page over the whole canvas. */
export function drawPage(page: Page, context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, palette: Palette): void {
  const scale = context.canvas.width / page.width;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.fillStyle = palette.paper;
  context.fillRect(0, 0, page.width, page.height);
  context.fontKerning = 'none'; // the PDF has none either
  for (const s of page.shapes) {
    if (s.kind === 'text') {
      const width = widthOf(s.text, s.size, s.bold);
      context.font = `${s.bold ? 600 : 400} ${s.size}px "${PAPER_FONT}"`;
      context.fillStyle = palette[s.color];
      context.fillText(s.text, s.align === 'left' ? s.x : s.align === 'right' ? s.x - width : s.x - width / 2, s.y);
      continue;
    }
    context.beginPath();
    if (s.kind === 'box') {
      context.roundRect(s.x, s.y, s.width, s.height, s.radius ?? 0);
      if (s.fill) {
        context.fillStyle = palette[s.fill];
        context.fill();
      }
      if (!s.stroke) continue;
      context.strokeStyle = palette[s.stroke];
      context.lineWidth = 0.6;
      context.setLineDash([]);
      context.stroke();
      continue;
    }
    s.points.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)));
    if (s.kind === 'head') {
      context.fillStyle = palette[s.color];
      context.fill();
    } else {
      context.strokeStyle = palette[s.color];
      context.lineWidth = s.width;
      context.setLineDash(s.dotted ? [1.4, 1.4] : []);
      context.stroke();
    }
  }
}
