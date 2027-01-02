/** How many IDs after its newest a program may still borrow for. Later than that, it may not be offered anymore. */
export const REACH = 2;

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** The ID numbers a program has no flowchart for, but can borrow one: every gap, and a few after its newest. `newest` is the newest ID of any program. */
export function borrowingIds(own: readonly string[], newest: string): string[] {
  if (!own.length) return [];
  const has = own.map(Number);
  return range(Math.min(...has), Math.min(Math.max(...has) + REACH, Math.max(Number(newest), ...has))).filter((n) => !has.includes(n)).map(String);
}

/** Whose flowchart to borrow: the closest ID number, and the older one of two. null when there is nothing to borrow. */
export function closestId(own: readonly string[], wanted: string, newest: string): string | null {
  if (!borrowingIds(own, newest).includes(wanted)) return null;
  const away = (id: string) => Math.abs(Number(id) - Number(wanted));
  return own.toSorted((a, b) => away(a) - away(b) || Number(a) - Number(b))[0] ?? null;
}
