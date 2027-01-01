const COLORS = ['red', 'orange', 'yellow', 'lime', 'teal', 'blue', 'violet', 'pink'] as const;
export type PaperColor = (typeof COLORS)[number];
/** Colors by name. Their values are in tokens.css, as --paper-<name>. */
const INKS = ['paper', 'ink', 'muted', 'wire', 'rule', 'band', 'stripe', ...COLORS.map((c) => `tint-${c}` as const)] as const;
export type Ink = (typeof INKS)[number];
export type Palette = Record<Ink, string>;

/** Reads every color once, and refuses to print with one missing. */
export function readPalette(read: (name: string) => string): Palette {
  const found = INKS.map((ink) => [ink, read(`--paper-${ink}`).trim()] as const);
  const missing = found.find(([, value]) => !value);
  if (missing) throw new Error(`tokens.css has no --paper-${missing[0]}`);
  return Object.fromEntries(found) as Palette;
}
