import type { RefObject } from 'react';
import { IconButton, Tooltip } from '@/design-system';
import type { CanvasControls } from './FlowCanvas';

export function ZoomTools({ canvas }: { canvas: RefObject<CanvasControls | null> }) {
  return (
    <>
      <Tooltip text="Zoom out"><IconButton icon="minus" label="Zoom out" onClick={() => canvas.current?.zoomOut()} /></Tooltip>
      <Tooltip text="Zoom in"><IconButton icon="plus" label="Zoom in" onClick={() => canvas.current?.zoomIn()} /></Tooltip>
      <Tooltip text="Fit to screen"><IconButton icon="fit" label="Fit to screen" onClick={() => canvas.current?.fit()} /></Tooltip>
    </>
  );
}
