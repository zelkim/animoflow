import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { allChecklists } from '../../../tests/sweep';
import { toChecklist } from './checklist';
import { layout } from './index';
import { normalize } from './normalize';

const table = (...args: Parameters<typeof layout>) => toChecklist(layout(...args));
const shape = (t: ReturnType<typeof table>) => t.years.map((y) => [y.year, y.terms.map((x) => [x.term, x.rows.map((r) => r.course.code)])]);

describe('a checklist', () => {
  const small = checklist(course('B', '1-2', { pre: ['A'], softPre: ['X', 'A'], coreq: ['LAB'] }), course('A', '1-1'), course('LAB', '1-2', { units: 1 }), course('C', '2-1'), course('OPT', null, { pre: ['A'] }));

  it('[B1] lists years and terms in order, and courses in the order they are printed', () => {
    expect(shape(table(small))).toEqual([[1, [[1, ['A']], [2, ['B', 'LAB']]]], [2, [[1, ['C']]]]]);
  });
  it('[B2] writes requisites by kind, and a course that is both hard and soft only as hard', () => {
    expect(table(small).years[0]?.terms[1]?.rows[0]?.requisites).toEqual([{ kind: 'h', codes: ['A'] }, { kind: 's', codes: ['X'] }, { kind: 'c', codes: ['LAB'] }]);
    expect(table(small).years[0]?.terms[0]?.rows[0]?.requisites).toEqual([]);
  });
  it('[B3] keeps courses without a term apart', () => {
    expect(table(small).options.map((r) => [r.id, r.key, r.requisites])).toEqual([['OPT', 'OPT', [{ kind: 'h', codes: ['A'] }]]]);
  });
  it('[B4] has the subtotals and the total of the official BSCS-ST document', () => {
    const t = table(JSON.parse(readFileSync(new URL('../../../tests/contracts/checklist-BSCS-ST-123.json', import.meta.url), 'utf8')));
    expect(t.years.flatMap((y) => y.terms.map((x) => [x.units, x.nonAcademicUnits]))).toEqual([[14, 0], [17, 3], [17, 3], [17, 0], [17, 1], [15, 0], [16, 1], [15, 0], [14, 0], [14, 0], [15, 1], [2, 0]]);
    expect([t.units, t.nonAcademicUnits, t.years.map((y) => y.academicYear)]).toEqual([173, 9, ['2023-2024', '2024-2025', '2025-2026', '2026-2027']]);
  });
  it('[B5] follows a moved course, and leaves out terms without courses', () => {
    expect(shape(table(small, { moves: { C: { year: 2, term: 3, row: 0 } }, editing: true }))).toEqual([[1, [[1, ['A']], [2, ['B', 'LAB']]]], [2, [[3, ['C']]]]]);
  });
  it('[B6] has every scheduled course of all 1,496 checklists once, in its own term', () => {
    const wrong = allChecklists().filter((c) => {
      const listed = toChecklist(normalize(c)).years.flatMap((y) => y.terms.flatMap((t) => t.rows.map((r) => `${r.course.code}@${y.year}-${t.term}`))).sort();
      return !listed.length !== !c.courses.some((x) => x.terms.length) || listed.join() !== c.courses.flatMap((x) => x.terms.map((t) => `${x.code}@${t.year}-${t.term}`)).sort().join();
    });
    expect(wrong.map((c) => `${c.program} ${c.batchId}`)).toEqual([]);
  });
});
