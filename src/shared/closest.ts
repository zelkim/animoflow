/** How many IDs after its newest a program may still borrow for. Later than that, it may not be offered anymore. */
export const REACH = 2;
/** The ID numbers a program has no flowchart for, but can borrow one: every gap, and a few after its newest. `newest` is the newest ID of any program. */
export const borrowingIds = (_own: readonly string[], _newest: string): string[] => [];
/** Whose flowchart to borrow: the closest ID number, and the older one of two. null when there is nothing to borrow. */
export const closestId = (_own: readonly string[], _wanted: string, _newest: string): string | null => null;
