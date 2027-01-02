import type { Course } from './types';

export interface Changed {
  code: string;
  /** In words, such as "Units: 3 → 4". */
  changes: string[];
}
export interface Comparison {
  added: Course[];
  removed: Course[];
  changed: Changed[];
}

const LISTS = [['pre', 'Pass first'], ['softPre', 'Take first'], ['coreq', 'Take together with'], ['sharesUnitsWith', 'Choose one of']] as const;
const termsOf = (c: Course) => c.terms.map((t) => `Year ${t.year}, Term ${t.term}`).sort().join(' and ') || 'no term';
/** The details that are one value, with their name and how to write them. */
const values = (c: Course) => [
  ['Title', c.title || 'nothing'],
  ['Units', c.units === null ? 'not set' : String(c.units)],
  ['Kind of units', c.unitType ?? 'not set'],
  ['Term', termsOf(c)],
] as const;

/** What someone changed. A new code counts as one course removed and one added. The order of anything never counts. */
export function compare(before: Course[], after: Course[]): Comparison {
  const [old, now] = [new Map(before.map((c) => [c.code, c])), new Map(after.map((c) => [c.code, c]))];
  return {
    added: after.filter((c) => !old.has(c.code)),
    removed: before.filter((c) => !now.has(c.code)),
    changed: after.flatMap((c) => {
      const from = old.get(c.code);
      const changes = from ? differences(from, c) : [];
      return changes.length ? [{ code: c.code, changes }] : [];
    }),
  };
}

function differences(a: Course, b: Course): string[] {
  const to = values(b);
  const out = values(a).flatMap(([name, was], i) => (was === to[i]?.[1] ? [] : [`${name}: ${was} → ${to[i]?.[1]}`]));
  for (const [key, name] of LISTS) {
    const parts = [['added', b[key].filter((x) => !a[key].includes(x))], ['removed', a[key].filter((x) => !b[key].includes(x))]] as const;
    const said = parts.filter(([, codes]) => codes.length).map(([what, codes]) => `${what} ${codes.join(' and ')}`);
    if (said.length) out.push(`${name}: ${said.join(', ')}`);
  }
  if (a.preNotes !== b.preNotes) out.push(`Also printed: ${a.preNotes || 'nothing'} → ${b.preNotes || 'nothing'}`);
  return out;
}

/** A short text that is the same for two flowcharts with the same content. Notices changes; it is no protection against forging. */
export function fingerprint(courses: Course[]): string {
  const text = courses.map((c) => JSON.stringify([c.code, ...values(c).map(([, v]) => v), ...LISTS.map(([key]) => c[key].toSorted()), c.preNotes])).sort().join('\n');
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) {
    const n = text.charCodeAt(i);
    a = Math.imul(a ^ n, 2654435761);
    b = Math.imul(b ^ n, 1597334677);
  }
  return [a, b].map((n) => (n >>> 0).toString(16).padStart(8, '0')).join('');
}
