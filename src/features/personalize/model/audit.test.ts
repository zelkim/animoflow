import { describe, expect, it } from 'vitest';
import { layout } from '@/flowchart/engine';
import { checklist, course } from '@tests/course';
import type { Grade } from '@/shared/grades';
import { audit, formatGpa } from './audit';
import { newVersion, withChange } from './version';

const scene = layout(checklist(
  course('A', '1-1', { units: 3 }), course('B', '1-1', { units: 3 }), course('PE', '1-1', { units: 2 }), course('NSTP', '1-1', { units: 3, unitType: 'non-academic' }),
  course('C', '1-2', { units: 5 }), course('D', '1-2', { units: 3 }), course('E', '1-2', { units: 1 }), course('G', '1-2', { units: 2 }),
));
const graded = (grades: Record<string, Grade>) => Object.entries(grades).reduce((v, [key, grade]) => withChange(v, key, { grade }), newVersion('TEST', '123'));

describe('an audit', () => {
  // By hand. Term 1: (3 x 4.0 + 3 x 3.0 + 2 x 0.0) / 8 = 21 / 8. Term 2: only C has a number, 1.5. Together: (21 + 7.5) / 13.
  const all = audit(scene, graded({ A: '4.0', B: '3.0', PE: '0.0', NSTP: 'P', C: '1.5', D: 'W', E: 'IP', G: 'F' }));
  it('[B1] weighs the GPA per term and overall by units, counting 0.0 but no letters', () => {
    expect(all.terms).toEqual({ '1-1': 21 / 8, '1-2': 1.5 });
    expect(formatGpa(all.gpa ?? 0)).toBe('2.192');
  });
  it('[B2] counts the units of courses passed with 1.0 or higher, or Passed, and keeps non-academic ones apart', () => {
    expect([all.passed, all.total, all.graded]).toEqual([{ units: 11, nonAcademicUnits: 3 }, { units: 19, nonAcademicUnits: 3 }, 8]);
    expect(audit(scene, graded({ A: '1.0' })).passed.units).toBe(3);
  });
  it('[B3] a number on a non-academic course does not touch the GPA', () => {
    const one = audit(scene, graded({ A: '4.0', NSTP: '1.0' }));
    expect([one.gpa, one.passed]).toEqual([4, { units: 3, nonAcademicUnits: 3 }]);
  });
  it('[B4] without any number there is no GPA', () => {
    expect([audit(scene, graded({})).gpa, audit(scene, graded({ A: 'IP' })).gpa, audit(scene, graded({ A: 'IP' })).terms]).toEqual([null, null, {}]);
  });
  it('[B5] a course printed in two terms counts once, with its later grade', () => {
    const twice = layout(checklist(course('A', ['1-1', '1-3'], { units: 3 }), course('B', '1-2', { units: 3 })));
    const a = audit(twice, graded({ A: '0.0', 'A#2': '3.0', B: '4.0' }));
    expect([a.passed.units, a.total.units, a.gpa]).toEqual([6, 6, 3.5]);
  });
  it('[B6] courses that share their units count once', () => {
    const either = layout(checklist(course('A', '1-1', { sharesUnitsWith: ['B'] }), course('B', '1-1', { sharesUnitsWith: ['A'] })));
    expect(audit(either, graded({ B: '3.0' }))).toEqual(expect.objectContaining({ passed: { units: 3, nonAcademicUnits: 0 }, total: { units: 3, nonAcademicUnits: 0 } }));
  });
  it('[B7] a moved course counts in the term it was moved to', () => {
    const moved = layout(checklist(course('A', '1-1'), course('B', '1-2')), { moves: { A: { year: 1, term: 2, row: 5 } }, editing: true });
    expect(audit(moved, graded({ A: '3.0', B: '2.0' })).terms).toEqual({ '1-2': 2.5 });
  });
});
