import { z } from 'zod';

// Small conveniences for someone who comes back. Only on their device: the privacy page lists both.
const ID = 'animoflow:id';
const OPENED = 'animoflow:opened';
const KEEP = 3;
const AllOpened = z.array(z.object({ program: z.string(), id: z.string() }));
export type Opened = z.infer<typeof AllOpened>[number];

/** Storage can be full, blocked or damaged. Then nothing is remembered, and nothing breaks. */
function attempt<T>(action: () => T, otherwise: T): T {
  try {
    return action();
  } catch {
    return otherwise;
  }
}
export const recallId = () => attempt(() => localStorage.getItem(ID) ?? '', '');
/** An empty ID number means any, which is nothing to remember. */
export const rememberId = (id: string) => attempt(() => (id ? localStorage.setItem(ID, id) : localStorage.removeItem(ID)), undefined);

export const recallOpened = (): Opened[] => attempt(() => AllOpened.safeParse(JSON.parse(localStorage.getItem(OPENED) ?? '[]')).data ?? [], []);
export function rememberOpened(opened: Opened) {
  const others = recallOpened().filter((o) => o.program !== opened.program || o.id !== opened.id);
  attempt(() => localStorage.setItem(OPENED, JSON.stringify([opened, ...others].slice(0, KEEP))), undefined);
}
export const forgetOpened = () => attempt(() => localStorage.removeItem(OPENED), undefined);

export const dismissBorrowed = (_program: string, _id: string): void => {};
export const isBorrowedDismissed = (_program: string, _id: string): boolean => false;
