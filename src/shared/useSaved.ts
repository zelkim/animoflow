import { useEffect, useRef, useState } from 'react';

export type Saved = 'unchanged' | 'saved' | 'failed';
const UNDO_LIMIT = 200;

export interface Storage<T> {
  /** The localStorage key it is under. */
  key: (id: string) => string;
  save: (value: T) => boolean;
  read: (id: string) => T | null;
  onFirstSave?: ((value: T) => void) | undefined;
}

/** Something being edited. Every change is stored at once; there is no save button to forget. */
export function useSaved<T extends { id: string; updatedAt: string }>(start: T, { key, save, read, onFirstSave }: Storage<T>) {
  const [state, setState] = useState({ value: start, saved: (start.updatedAt ? 'saved' : 'unchanged') as Saved, past: [] as T[] });
  const typing = useRef<string>(undefined);
  const stored = useRef(start.updatedAt !== '');

  const put = (next: T, past: T[]) => {
    const value = { ...next, updatedAt: new Date().toISOString() };
    const saved = save(value) ? 'saved' : 'failed';
    setState({ value, saved, past });
    if (saved === 'saved' && !stored.current) {
      stored.current = true;
      onFirstSave?.(value);
    }
  };
  /** Changes with the same `label` in a row, such as letters of one note, are undone together. */
  const change = (edit: (value: T) => T, label?: string) => {
    const together = label !== undefined && label === typing.current;
    typing.current = label;
    put(edit(state.value), together ? state.past : [...state.past, state.value].slice(-UNDO_LIMIT));
  };
  const undo = () => {
    const last = state.past.at(-1);
    typing.current = undefined;
    if (last) put(last, state.past.slice(0, -1));
  };

  // Another tab changed it. Take that over, or the next change here would wipe it out.
  useEffect(() => {
    const update = (event: StorageEvent) => {
      const other = event.key === key(start.id) ? read(start.id) : null;
      if (other) setState({ value: other, saved: 'saved', past: [] });
    };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [start.id]);

  return { value: state.value, saved: state.saved, change, undo, canUndo: state.past.length > 0 };
}

/** Ctrl+Z or Cmd+Z, except while typing, where the browser's own undo is expected. */
export function useUndoKey(undo: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLTextAreaElement || (event.target instanceof HTMLInputElement && event.target.type !== 'radio');
      if (typing || event.key.toLowerCase() !== 'z' || !(event.ctrlKey || event.metaKey) || event.shiftKey) return;
      event.preventDefault();
      undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}
