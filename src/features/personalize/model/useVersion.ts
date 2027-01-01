import { useEffect, useRef, useState } from 'react';
import { readVersion, saveVersion, storageKey } from './storage';
import type { Version } from './version';

export type Saved = 'unchanged' | 'saved' | 'failed';
const UNDO_LIMIT = 200;

/** A version being edited. Every change is stored at once; there is no save button to forget. */
export function useVersion(start: Version, { onFirstSave }: { onFirstSave?: (version: Version) => void } = {}) {
  const [state, setState] = useState({ version: start, saved: (start.updatedAt ? 'saved' : 'unchanged') as Saved, past: [] as Version[] });
  const typing = useRef<string>(undefined);
  const stored = useRef(start.updatedAt !== '');

  const put = (next: Version, past: Version[]) => {
    const version = { ...next, updatedAt: new Date().toISOString() };
    const saved = saveVersion(version) ? 'saved' : 'failed';
    setState({ version, saved, past });
    if (saved === 'saved' && !stored.current) {
      stored.current = true;
      onFirstSave?.(version);
    }
  };
  /** Changes with the same `label` in a row, such as letters of one note, are undone together. */
  const change = (edit: (version: Version) => Version, label?: string) => {
    const together = label !== undefined && label === typing.current;
    typing.current = label;
    put(edit(state.version), together ? state.past : [...state.past, state.version].slice(-UNDO_LIMIT));
  };
  const undo = () => {
    const last = state.past.at(-1);
    typing.current = undefined;
    if (last) put(last, state.past.slice(0, -1));
  };

  // Another tab changed this version. Take it over, or the next change here would wipe it out.
  useEffect(() => {
    const update = (event: StorageEvent) => {
      const other = event.key === storageKey(start.id) ? readVersion(start.id) : null;
      if (other) setState({ version: other, saved: 'saved', past: [] });
    };
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [start.id]);

  return { version: state.version, saved: state.saved, change, undo, canUndo: state.past.length > 0 };
}
