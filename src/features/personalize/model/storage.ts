import type { Version } from './version';
export const saveVersion = (_v: Version): boolean => false;
export const readVersion = (_id: string): Version | null => null;
export const listVersions = (): { versions: Version[]; unreadable: number } => ({ versions: [], unreadable: 0 });
export const removeVersion = (_id: string): void => {};
