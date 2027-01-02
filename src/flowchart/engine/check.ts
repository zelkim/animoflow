import type { Course } from './types';

/** Something that has to be fixed before a flowchart can be submitted. `code` is the course to open, if there is one. */
export interface Problem {
  code: string | null;
  text: string;
}

const inWords = (items: string[]) => (items.length < 2 ? items.join() : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** What makes a flowchart impossible to draw or to follow. The editor shows this, and the server checks it again. */
export function findProblems(courses: Course[]): Problem[] {
  if (!courses.some((c) => c.terms.length)) return [{ code: null, text: 'No course has a term yet.' }];
  const problems: Problem[] = [];
  const times = new Map<string, number>();
  for (const { code } of courses) times.set(code, (times.get(code) ?? 0) + 1);

  for (const { code, title, pre, softPre } of courses) {
    if (!code.trim()) {
      problems.push({ code, text: 'A course has no code.' });
      continue;
    }
    if (!title.trim()) problems.push({ code, text: `${code} has no title.` });
    if (pre.includes(code) || softPre.includes(code)) problems.push({ code, text: `${code} is listed as its own prerequisite.` });
  }
  for (const [code, n] of times) if (n > 1 && code.trim()) problems.push({ code, text: `${code} is listed ${n} times. Give each course its own code, or remove the extra ones.` });
  return [...problems, ...findCircles(courses)];
}

/** Courses that can never be taken, because each needs the other first. */
export const findCircles = (courses: Course[]): Problem[] =>
  circles(courses).map((circle) => ({ code: circle[0] ?? null, text: `${inWords(circle)} need each other in a circle. Remove one of the arrows.` }));

/** Groups of courses that can all be reached from each other through prerequisites. */
function circles(courses: Course[]): string[][] {
  const needs = new Map(courses.map((c) => [c.code, [...c.pre, ...c.softPre].filter((p) => p !== c.code)]));
  const reach = new Map<string, Set<string>>();
  for (const start of needs.keys()) {
    const seen = new Set<string>();
    const todo = [...(needs.get(start) ?? [])];
    for (let next = todo.pop(); next !== undefined; next = todo.pop()) {
      if (seen.has(next)) continue;
      seen.add(next);
      todo.push(...(needs.get(next) ?? []));
    }
    reach.set(start, seen);
  }
  const found = new Map<string, string[]>();
  for (const [code, seen] of reach) {
    if (!seen.has(code)) continue;
    const group = [...seen].filter((other) => reach.get(other)?.has(code)).sort();
    found.set(group.join('\n'), group);
  }
  return [...found.values()];
}
