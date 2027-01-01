import type { ReactNode } from 'react';
import { Heading } from '../../atoms/Heading';

export interface CanvasPageProps {
  title: string;
  canvas: ReactNode;
  /** What the canvas holds, such as "Flowchart". */
  canvasLabel: string;
  tools?: ReactNode;
  /** Legend, options or details, beside the canvas on wide screens and below it on phones. */
  side?: ReactNode;
  sideLabel?: string;
}

export function CanvasPage({ title, canvas, canvasLabel, tools, side, sideLabel = 'Details' }: CanvasPageProps) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-line-faint px-4 py-3">
        <Heading level={1} size="md">{title}</Heading>
        {tools && <div role="toolbar" aria-label={`${canvasLabel} tools`} className="flex flex-wrap items-center gap-1">{tools}</div>}
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        <section aria-label={canvasLabel} className="relative min-h-canvas min-w-0 flex-1"><div className="absolute inset-0">{canvas}</div></section>
        {side && <aside aria-label={sideLabel} className="min-w-0 border-t border-line-faint p-4 lg:border-t-0 lg:border-l lg:w-side lg:overflow-y-auto">{side}</aside>}
      </div>
    </div>
  );
}
