import { z } from 'zod';
import { parseDocument } from '@/shared/submission';
import type { Draft } from './draft';

const PREFIX = 'animoflow:draft:';
export const draftKey = (id: string) => `${PREFIX}${id}`;
const Extra = z.object({ id: z.string().min(1), updatedAt: z.string(), original: z.array(z.unknown()).nullable() });

/** A draft can be unfinished in ways a submission cannot, so the missing parts are filled in only for the check. */
function parse(text: string | null): Draft | null {
  try {
    const data = JSON.parse(text ?? 'null') as Draft | null;
    if (!data || !Extra.safeParse(data).success) return null;
    const sound = (courses: unknown) => Array.isArray(courses) && (courses.length === 0 || parseDocument({ program: 'XX', programName: 'XXX', college: 'CCS', batchId: data.batchId, courses }) !== null);
    const texts = [data.program, data.programName, data.college].every((t) => typeof t === 'string');
    return texts && sound(data.courses) && (data.original === null || sound(data.original)) ? data : null;
  } catch {
    return null;
  }
}

/** False when the browser refuses, because storage is full or blocked. */
export function saveDraft(draft: Draft): boolean {
  try {
    localStorage.setItem(draftKey(draft.id), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}
export function readDraft(id: string): Draft | null {
  try {
    return parse(localStorage.getItem(draftKey(id)));
  } catch {
    return null;
  }
}
/** Every draft on this device, last changed first. */
export function listDrafts(): Draft[] {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => parse(localStorage.getItem(k)))
      .filter((d) => d !== null)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}
export function removeDraft(id: string) {
  localStorage.removeItem(draftKey(id));
}
