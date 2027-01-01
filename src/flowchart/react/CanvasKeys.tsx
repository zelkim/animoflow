import { Text } from '@/design-system';

/** How to get around a flowchart with a mouse. Says nothing on a touch screen, where dragging and pinching need no words. */
export function CanvasKeys() {
  const touch = typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches;
  if (touch) return null;
  return (
    <>
      <Text tone="muted">Scroll to move up and down, or drag the background.</Text>
      <Text tone="muted">Hold Shift to go left and right, and Ctrl or Alt to zoom.</Text>
    </>
  );
}
