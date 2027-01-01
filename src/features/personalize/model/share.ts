import type { Version } from './version';
export const encodeVersion = async (_v: Version): Promise<string> => '';
export const decodeVersion = async (_text: string): Promise<Version | null> => null;
export const toFile = (_v: Version): { name: string; text: string } => ({ name: '', text: '' });
export const fromFile = (_text: string): Version | null => null;
