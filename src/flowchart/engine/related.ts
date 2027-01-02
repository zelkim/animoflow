import type { Link } from './types';

/** A box, everything that has to be taken before it, and everything it opens. */
export function related(links: Link[], id: string): Set<string> {
  const walk = (next: (l: Link) => [string, string]) => {
    const seen = new Set([id]);
    for (const at of seen) for (const l of links) if (next(l)[0] === at) seen.add(next(l)[1]);
    return seen;
  };
  return new Set([...walk((l) => [l.to, l.from]), ...walk((l) => [l.from, l.to])]);
}
