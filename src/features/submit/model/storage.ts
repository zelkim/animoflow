import type { Draft } from './draft';
export const draftKey = (id: string) => `animoflow:draft:${id}`;
export const saveDraft = (_d: Draft): boolean => false;
export const readDraft = (_id: string): Draft | null => null;
export const listDrafts = (): Draft[] => [];
export const removeDraft = (_id: string): void => {};
