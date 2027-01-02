// The names are those of the design system's course colors.
const COLORS = ['lime', 'teal', 'red', 'yellow', 'orange', 'violet', 'blue', 'pink'] as const;

/** Every ID number has a color that never changes. There are eight, so it repeats after eight years. */
export const colorOfId = (id: string) => COLORS[Number(id) % COLORS.length] ?? COLORS[0];
