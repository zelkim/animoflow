import { describeUnits } from '@/shared/format';
import type { Course, PlacedBox, Scene } from '../engine';

export interface Related {
  code: string;
  /** The box to go to, or null when it is not on the chart. */
  id: string | null;
  why?: string;
}
export interface Details {
  box: PlacedBox;
  course: Course;
  units: string;
  /** Set when the units belong to a choice between courses. */
  either: string;
  when: string;
  hard: Related[];
  soft: Related[];
  together: Related[];
  opens: Related[];
  warning: string | null;
}

/** Everything the side panel says about one box. */
export function details(scene: Scene, id: string): Details | null {
  const box = scene.boxes.find((b) => b.id === id);
  const column = scene.columns[box?.column ?? -1];
  if (!box || !column) return null;
  const codeOf = (boxId: string) => scene.boxes.find((b) => b.id === boxId)?.code ?? boxId;
  const { course } = box;
  const before = scene.lines.filter((l) => l.to === id);

  const one = (code: string): Related => {
    const line = before.find((l) => codeOf(l.from) === code);
    if (line) return { code, id: line.from };
    const missing = box.unlinked.find((u) => u.code === code);
    return { code, id: null, why: missing?.reason === 'option' ? 'one of the options' : 'not in this checklist' };
  };
  const together = (code: string): Related => {
    const near = scene.boxes.filter((b) => b.code === code).sort((a, b) => Math.abs(a.column - box.column) - Math.abs(b.column - box.column))[0];
    return near ? { code, id: near.id } : { code, id: null, why: 'not on this chart' };
  };
  const odd = before.find((l) => l.direction !== 'forward');
  const byHand = box.moved || scene.boxes.some((b) => b.id === odd?.from && b.moved);
  return {
    box,
    course,
    units: describeUnits(course.units, course.unitType === 'non-academic') + (course.unitType === 'optional' ? ', optional, not in the term total' : ''),
    either: course.sharesUnitsWith.length ? `Take this or ${course.sharesUnitsWith.join(' or ')}. Their units count once.` : '',
    when: `Year ${column.year}, Term ${column.term}${column.academicYear ? ` (${column.academicYear})` : ''}`,
    hard: course.pre.map(one),
    soft: course.softPre.filter((c) => !course.pre.includes(c)).map(one),
    together: course.coreq.map(together),
    opens: scene.lines.filter((l) => l.from === id).map((l) => ({ code: codeOf(l.to), id: l.to })),
    warning: odd ? `${byHand ? 'You placed' : 'The checklist schedules'} ${codeOf(odd.from)} in ${odd.direction === 'same' ? 'the same' : 'a later'} term.` : null,
  };
}
