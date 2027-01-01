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
/** Where the wheel takes the chart while Shift or Alt is held. null: nothing to do with us. */
export const turnWheel = (_view: View, _turn: Turn, _at: Point, _limits: { min: number; max: number }): View | null => null;
