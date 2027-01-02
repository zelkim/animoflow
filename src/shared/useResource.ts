import { useEffect, useRef, useState } from 'react';

export interface Resource<T> {
  /** null until the first answer. */
  data: T | null;
  error: Error | null;
  refreshing: boolean;
  /** Settles when the request does, so a Button can show it is busy. */
  retry: () => Promise<void>;
}

/** Loads something, and loads again when `key` changes. Late answers to an old key are dropped. */
export function useResource<T>(load: (signal: AbortSignal) => Promise<T>, key: string): Resource<T> {
  const empty = { key, data: null as T | null, error: null as Error | null, refreshing: false };
  const [saved, setState] = useState(empty);
  const state = saved.key === key ? saved : empty;
  const running = useRef<AbortController>(null);

  const run = async () => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    setState({ ...state, refreshing: state.data !== null });
    try {
      const data = await load(controller.signal);
      if (!controller.signal.aborted) setState({ key, data, error: null, refreshing: false });
    } catch (error) {
      if (!controller.signal.aborted) setState({ ...state, error: error instanceof Error ? error : new Error(String(error)), refreshing: false });
    }
  };
  // Only a new key starts a new request.
  useEffect(() => {
    void run();
    return () => running.current?.abort();
  }, [key]);

  return { data: state.data, error: state.error, refreshing: state.refreshing, retry: run };
}
