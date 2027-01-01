import { parseVersion, type Version } from './version';

const PREFIX = 'animoflow:version:';
/** One entry per version, so two tabs with different versions never touch each other's. */
export const storageKey = (id: string) => `${PREFIX}${id}`;

function parse(text: string | null): Version | null {
  try {
    return text === null ? null : parseVersion(JSON.parse(text));
  } catch {
    return null;
  }
}

/** False when the browser refuses, because storage is full or blocked. */
export function saveVersion(version: Version): boolean {
  try {
    localStorage.setItem(storageKey(version.id), JSON.stringify(version));
    return true;
  } catch {
    return false;
  }
}
export function readVersion(id: string): Version | null {
  try {
    return parse(localStorage.getItem(storageKey(id)));
  } catch {
    return null;
  }
}
/** Every version on this device, last changed first. Damaged ones are counted and left alone. */
export function listVersions(): { versions: Version[]; unreadable: number } {
  try {
    const all = Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).map((k) => parse(localStorage.getItem(k)));
    const versions = all.filter((v) => v !== null).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return { versions, unreadable: all.length - versions.length };
  } catch {
    return { versions: [], unreadable: 0 };
  }
}
export function removeVersion(id: string) {
  localStorage.removeItem(storageKey(id));
}
