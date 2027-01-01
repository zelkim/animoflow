import type { Palette } from './palette';
import type { Page } from './types';
/** The name the two font files get in the browser, so a page looks the same as the PDF. */
export const PAPER_FONT = 'Animo Paper';
export const drawPage = (_page: Page, _context: CanvasRenderingContext2D, _palette: Palette): void => {};
