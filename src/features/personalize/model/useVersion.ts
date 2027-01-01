import { useSaved, type Saved } from '@/shared/useSaved';
import { readVersion, saveVersion, storageKey } from './storage';
import type { Version } from './version';

export type { Saved };

/** A version being edited. */
export function useVersion(start: Version, { onFirstSave }: { onFirstSave?: (version: Version) => void } = {}) {
  const { value: version, ...rest } = useSaved(start, { key: storageKey, save: saveVersion, read: readVersion, onFirstSave });
  return { version, ...rest };
}
