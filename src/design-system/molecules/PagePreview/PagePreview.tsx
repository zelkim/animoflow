import type { ReactNode } from 'react';

export interface PreviewPage {
  /** In points. Only the shape matters here. */
  width: number;
  height: number;
  /** Draws the page on a canvas that already has the right size. */
  draw: (canvas: HTMLCanvasElement) => void;
}
export const PagePreview = (_props: { pages: PreviewPage[] }): ReactNode => null;
