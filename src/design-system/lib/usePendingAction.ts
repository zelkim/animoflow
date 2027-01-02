import { useRef, useState, type MouseEvent } from 'react';

export type Action = (event: MouseEvent<HTMLButtonElement>) => unknown;

/**
 * Runs an action and, if it returns a promise, ignores further clicks until it settles.
 * A ref decides, not state, so a second click in the same frame is ignored too.
 */
export function usePendingAction(action: Action | undefined, pendingFromOutside = false) {
  const busy = useRef(false);
  const [running, setRunning] = useState(false);

  const run = (event: MouseEvent<HTMLButtonElement>) => {
    if (busy.current || pendingFromOutside) {
      event.preventDefault(); // also stops a submit button from submitting again
      return;
    }
    const result = action?.(event);
    if (result instanceof Promise) {
      busy.current = true;
      setRunning(true);
      // A rejection still reaches the console: the caller is the one who must handle it.
      void result.finally(() => {
        busy.current = false;
        setRunning(false);
      });
    }
  };
  return { pending: running || pendingFromOutside, run };
}
