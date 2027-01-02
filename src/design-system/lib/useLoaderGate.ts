import { useEffect, useRef, useState } from 'react';

export const LOADER_DELAY = 500;
export const LOADER_MINIMUM = 200;

/** True while a loader should be on screen: never for quick loads, and never for just a flash. */
export function useLoaderGate(loading: boolean) {
  const [shown, setShown] = useState(false);
  const since = useRef(0);

  useEffect(() => {
    if (loading === shown) return;
    const wait = loading ? LOADER_DELAY : Math.max(0, since.current + LOADER_MINIMUM - Date.now());
    const timer = setTimeout(() => {
      since.current = Date.now();
      setShown(loading);
    }, wait);
    return () => clearTimeout(timer);
  }, [loading, shown]);

  return shown;
}
