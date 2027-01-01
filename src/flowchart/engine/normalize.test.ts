import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { normalize } from './normalize';

const chart = (...courses: Parameters<typeof checklist>) => normalize(checklist(...courses));
const arrows = (c: ReturnType<typeof chart>) => c.links.map((l) => `${l.from} > ${l.to}`);

describe('columns', () => {
  it('[B1] follow year and term, whatever order the checklist lists courses in', () => {
    // BSA is listed Y1T1, Y2T1, Y1T2
    const c = chart(course('A', '1-1'), course('B', '2-1'), course('C', '1-2'));
    expect(c.columns.map((x) => `${x.year}-${x.term}`)).toEqual(['1-1', '1-2', '1-3', '2-1']);
  });
  it('[B2] keep a term that has no courses', () => {
    const c = chart(course('A', '1-1'), course('B', '1-3'));
    expect(c.columns.map((x) => x.count)).toEqual([1, 0, 1]);
  });
  it('[B3] take the academic year of a term with no courses from its neighbors', () => {
    const c = chart(course('A', '1-1'), course('B', '2-1'));
    expect(c.columns.map((x) => x.academicYear)).toEqual(['2023-2024', '2023-2024', '2023-2024', '2024-2025']);
  });
  it('[B4] add up units, leaving out the ones not printed', () => {
    const c = chart(course('A', '1-1', { units: 1.5 }), course('B', '1-1', { units: null }), course('C', '1-1', { units: 3 }));
    expect(c.columns[0]?.units).toBe(4.5);
  });
});

describe('boxes', () => {
  it('[B5] a course with no term is an option, not a box', () => {
    const c = chart(course('A', '1-1'), course('GEETHIC', null));
    expect(c.boxes.map((b) => b.code)).toEqual(['A']);
    expect(c.options.map((o) => o.code)).toEqual(['GEETHIC']);
  });
  it('[B6] a course printed in two terms has a box in each', () => {
    const c = chart(course('CAMFILM', ['2-1', '2-3']));
    expect(c.boxes.map((b) => [b.id, c.columns[b.column]?.term])).toEqual([['CAMFILM@2-1', 1], ['CAMFILM@2-3', 3]]);
  });
  it('[B7] a prerequisite that cannot have an arrow is kept with the reason', () => {
    const c = chart(course('GEETHIC', null), course('B', '1-1', { pre: ['GEETHIC', 'GONE'], softPre: ['LOST'] }));
    expect(c.boxes[0]?.unlinked).toEqual([
      { code: 'GEETHIC', reason: 'option' },
      { code: 'GONE', reason: 'missing' },
      { code: 'LOST', reason: 'missing' },
    ]);
  });
});

describe('arrows', () => {
  it('[B8] tell hard from soft prerequisites', () => {
    const c = chart(course('A', '1-1'), course('B', '1-1'), course('C', '1-2', { pre: ['A'], softPre: ['B'] }));
    expect(c.links.map((l) => [l.from, l.kind])).toEqual([['A@1-1', 'hard'], ['B@1-1', 'soft']]);
  });
  it('[B9] a course listed as both hard and soft gets one hard arrow', () => {
    const c = chart(course('A', '1-1'), course('B', '1-2', { pre: ['A'], softPre: ['A'] }));
    expect(c.links.map((l) => l.kind)).toEqual(['hard']);
  });
  it('[B10] come from the latest earlier copy of a repeated course', () => {
    const c = chart(course('A', ['1-1', '1-2', '2-1']), course('B', '1-3', { pre: ['A'] }));
    expect(arrows(c)).toEqual(['A@1-2 > B@1-3']);
  });
  it('[B11] go to every copy of a repeated course', () => {
    const c = chart(course('A', '1-1'), course('B', ['1-2', '1-3'], { pre: ['A'] }));
    expect(arrows(c)).toEqual(['A@1-1 > B@1-2', 'A@1-1 > B@1-3']);
  });
  it('[B12] are flagged, not fixed, when the checklist prints the prerequisite in the same or a later term', () => {
    const c = chart(course('A', '1-2'), course('B', '1-2', { pre: ['A'] }), course('C', '1-1', { pre: ['A'] }));
    expect(c.links.map((l) => [l.to, l.direction])).toEqual([['B@1-2', 'same'], ['C@1-1', 'back']]);
  });
  it('[B13] a course that names itself gets no arrow', () => {
    expect(chart(course('A', '1-1', { pre: ['A'] })).links).toEqual([]);
  });
});

describe('incomplete sources', () => {
  it('[B14] fewer than 4 in 10 courses with a term means the source is incomplete', () => {
    const options = (n: number) => Array.from({ length: n }, (_, i) => course(`O${i}`, null));
    expect(chart(...[1, 2, 3].map((n) => course(`A${n}`, '1-1')), ...options(7)).incomplete).toBe(true);
    expect(chart(...[1, 2, 3, 4].map((n) => course(`A${n}`, '1-1')), ...options(6)).incomplete).toBe(false);
  });
  it('[B15] an empty checklist gives an empty chart', () => {
    expect(chart()).toEqual({ columns: [], boxes: [], links: [], options: [], incomplete: false });
  });
});

describe('term totals', () => {
  const totals = (s: { columns: { units: number; nonAcademicUnits: number }[] }) => s.columns.map((c) => [c.units, c.nonAcademicUnits]);
  const pe = course('PE', '1-1', { units: 2, unitType: 'non-academic' });
  it('[B20] keep academic and non-academic units apart', () => {
    expect(totals(chart(course('A', '1-1'), pe))).toEqual([[3, 2]]);
  });
  it('[B21] leave out optional courses', () => {
    expect(totals(chart(course('A', '1-1'), course('MINOR01', '1-1', { unitType: 'optional' })))).toEqual([[3, 0]]);
  });
  it('[B22] count courses that share their units once', () => {
    expect(totals(chart(course('A', '1-1', { sharesUnitsWith: ['B'] }), course('B', '1-1', { sharesUnitsWith: ['A'] })))).toEqual([[3, 0]]);
  });
  it('[B23] are the printed ones when animoAPI gives them', () => {
    const printed = { ...checklist(course('A', '1-1')), termTotals: [{ year: 1, term: 1, academicUnits: 17, nonAcademicUnits: 3 }] };
    expect(totals(normalize(printed))).toEqual([[17, 3]]);
  });
  it.each(['BSCS-ST', 'BSA'])('[B24] added up here for %s 123 give what animoAPI prints', (program) => {
    const { termTotals, ...rest } = JSON.parse(readFileSync(new URL(`../../../tests/contracts/checklist-${program}-123.json`, import.meta.url), 'utf8'));
    expect(totals(normalize(rest)).filter(([a, n]) => a || n)).toEqual(termTotals.map((t: { academicUnits: number; nonAcademicUnits: number }) => [t.academicUnits, t.nonAcademicUnits]));
  });
});
