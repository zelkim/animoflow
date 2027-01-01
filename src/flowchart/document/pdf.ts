import type { Palette } from './palette';
import type { Page } from './types';
/** The two font files, as base64. */
export interface PaperFonts { regular: string; bold: string }
export const toPdf = async (_pages: Page[], _fonts: PaperFonts, _palette: Palette, _options: { compress?: boolean } = {}): Promise<ArrayBuffer> => new ArrayBuffer(0);
