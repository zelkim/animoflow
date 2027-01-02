import { useEffect, useRef } from 'react';

export interface PreviewPage {
  /** In points. Only the shape matters here. */
  width: number;
  height: number;
  /** Draws the page on a canvas that already has the right size. */
  draw: (canvas: HTMLCanvasElement) => void;
}

const SHARPNESS = 2;

export function PagePreview({ pages }: { pages: PreviewPage[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {pages.map((page, i) => <Sheet key={i} page={page} name={`Page ${i + 1} of ${pages.length}`} />)}
    </div>
  );
}

function Sheet({ page, name }: { page: PreviewPage; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) page.draw(canvas.current);
  }, [page]);
  return (
    <div role="img" aria-label={name}>
      <canvas ref={canvas} width={page.width * SHARPNESS} height={page.height * SHARPNESS} className="block h-auto w-full rounded-md" />
    </div>
  );
}
