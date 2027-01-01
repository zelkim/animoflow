import { drawPage, PAPER_FONT } from './canvas';
import { readPalette, type Palette } from './palette';
import { toPdf, type PaperFonts } from './pdf';
import type { Page } from './types';

/** What it takes to draw pages in a browser. */
export interface PaperKit {
  fonts: PaperFonts;
  palette: Palette;
}
/** 216 dots to an inch: small print stays readable when someone zooms in. */
const PICTURE_SCALE = 3;

function toBase64(data: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error ?? new Error('unreadable font'));
    reader.readAsDataURL(data);
  });
}
async function loadFont(file: string, weight: string) {
  const answer = await fetch(`/fonts/${file}.ttf`);
  if (!answer.ok) throw new Error(`no font ${file}`);
  const data = await answer.blob();
  const face = new FontFace(PAPER_FONT, await data.arrayBuffer(), { weight });
  document.fonts.add(await face.load());
  return toBase64(data);
}

let kit: Promise<PaperKit> | null = null;
/** Loads the fonts once. A failure is forgotten, so trying again can succeed. */
export function loadKit(): Promise<PaperKit> {
  kit ??= Promise.all([loadFont('Geist-Regular', '400'), loadFont('Geist-SemiBold', '600')]).then(([regular, bold]) => {
    const style = getComputedStyle(document.documentElement);
    return { fonts: { regular, bold }, palette: readPalette((name) => style.getPropertyValue(name)) };
  });
  kit.catch(() => (kit = null));
  return kit;
}

export function paint(page: Page, canvas: HTMLCanvasElement | OffscreenCanvas, { palette }: PaperKit) {
  const context = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!context) throw new Error('no canvas');
  drawPage(page, context, palette);
}
function toPng(page: Page, paper: PaperKit): Promise<Blob> {
  const canvas = new OffscreenCanvas(page.width * PICTURE_SCALE, page.height * PICTURE_SCALE);
  paint(page, canvas, paper);
  return canvas.convertToBlob({ type: 'image/png' });
}

/** One PDF, or one picture per page. */
export async function makeFiles(pages: Page[], type: 'pdf' | 'png', paper: PaperKit): Promise<Blob[]> {
  if (type === 'pdf') return [new Blob([await toPdf(pages, paper.fonts, paper.palette)], { type: 'application/pdf' })];
  const pictures: Blob[] = [];
  // One at a time: a long program at this size would fill a phone's memory.
  for (const page of pages) pictures.push(await toPng(page, paper));
  return pictures;
}
