import type { Palette } from './palette';
import type { Page } from './types';
import { widthOf } from './widths';

/** The two font files, as base64. */
export interface PaperFonts {
  regular: string;
  bold: string;
}

/** One PDF page per page, with real text that can be searched and copied. */
export async function toPdf(pages: Page[], fonts: PaperFonts, palette: Palette, { compress = true }: { compress?: boolean } = {}): Promise<ArrayBuffer> {
  const { jsPDF } = await import('jspdf');
  const sizes = pages.map((p) => ({ format: [p.width, p.height], orientation: p.width > p.height ? ('landscape' as const) : ('portrait' as const) }));
  const pdf = new jsPDF({ unit: 'pt', compress, putOnlyUsedFonts: true, ...sizes[0] });
  for (const [data, style] of [[fonts.regular, 'normal'], [fonts.bold, 'bold']] as const) {
    pdf.addFileToVFS(`Geist-${style}.ttf`, data);
    pdf.addFont(`Geist-${style}.ttf`, 'Geist', style);
  }
  pdf.setProperties({ title: 'Program flowchart', creator: 'animoFlow, powered by animo.li' });
  pages.forEach((page, i) => {
    const size = sizes[i];
    if (i > 0 && size) pdf.addPage(size.format, size.orientation);
    for (const s of page.shapes) {
      if (s.kind === 'text') {
        const width = widthOf(s.text, s.size, s.bold);
        const x = s.align === 'left' ? s.x : s.align === 'right' ? s.x - width : s.x - width / 2;
        pdf.setFont('Geist', s.bold ? 'bold' : 'normal').setFontSize(s.size).setTextColor(palette[s.color]).text(s.text, x, s.y);
      } else if (s.kind === 'box') {
        if (s.fill) pdf.setFillColor(palette[s.fill]);
        if (s.stroke) pdf.setDrawColor(palette[s.stroke]).setLineWidth(0.6).setLineDashPattern([], 0);
        pdf.roundedRect(s.x, s.y, s.width, s.height, s.radius ?? 0, s.radius ?? 0, s.fill && s.stroke ? 'FD' : s.fill ? 'F' : 'S');
      } else {
        const [start, ...rest] = s.points;
        if (!start) continue;
        const steps = rest.map((p, n) => [p.x - (s.points[n]?.x ?? 0), p.y - (s.points[n]?.y ?? 0)]);
        if (s.kind === 'head') pdf.setFillColor(palette[s.color]).lines(steps, start.x, start.y, [1, 1], 'F', true);
        else pdf.setDrawColor(palette[s.color]).setLineWidth(s.width).setLineDashPattern(s.dotted ? [1.4, 1.4] : [], 0).lines(steps, start.x, start.y);
      }
    }
  });
  return pdf.output('arraybuffer');
}
