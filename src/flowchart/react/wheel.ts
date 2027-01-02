import type { Point } from '../engine';

export interface View extends Point {
  zoom: number;
}
export interface Turn {
  deltaX: number;
  deltaY: number;
  /** 0: pixels. 1: lines. 2: pages. */
  deltaMode: number;
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}
const LINE = 20;
/** The same as React Flow's own, so Alt zooms as fast as Ctrl. */
const ZOOM_SPEED = 0.002;

/**
 * Where the wheel takes the chart while Shift or Alt is held. null: nothing to do with us.
 * React Flow handles the wheel alone, Ctrl, Cmd and pinching. It loses Shift where the browser already turned
 * the wheel sideways, and it follows Alt by key presses, which get stuck when the window loses focus.
 */
export function turnWheel(view: View, turn: Turn, at: Point, limits: { min: number; max: number }): View | null {
  if (turn.ctrlKey || turn.metaKey || !(turn.shiftKey || turn.altKey)) return null;
  const delta = (turn.deltaY || turn.deltaX) * (turn.deltaMode ? LINE : 1);
  if (!turn.altKey) return { ...view, x: view.x - delta };
  const zoom = Math.min(limits.max, Math.max(limits.min, view.zoom * 2 ** (-delta * ZOOM_SPEED)));
  const grow = zoom / view.zoom;
  return grow === 1 ? view : { x: at.x - (at.x - view.x) * grow, y: at.y - (at.y - view.y) * grow, zoom };
}
