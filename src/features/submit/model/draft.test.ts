import { describe, expect, it } from 'vitest';
import { course } from '@tests/course';
import { addCourse, codeProblem, moveCourse, newDraft, parseUnits, relate, removeCourse, renameCourse, setTerm, unrelate, updateCourse } from './draft';

const chart = { programName: 'Test Program', college: 'CCS', courses: [course('A', '1-1'), course('B', '1-2', { pre: ['A'], coreq: ['LAB'] }), course('LAB', '1-2', { coreq: ['B'] }), course('C', '1-3', { softPre: ['B'] })] };
const draft = newDraft('TEST', '123', chart);
const get = (d: typeof draft, code: string) => d.courses.find((c) => c.code === code);

describe('a draft', () => {
  it('[B1] starts empty, or as a copy that remembers what it came from', () => {
    const empty = newDraft('NEW', '125', null);
    expect([empty.courses, empty.original, empty.program, empty.batchId]).toEqual([[], null, 'NEW', '125']);
    expect([draft.courses, draft.original, draft.programName, draft.college]).toEqual([chart.courses, chart.courses, 'Test Program', 'CCS']);
    expect(draft.id).not.toBe(empty.id);
  });
  it('[B2] gets new courses with a free code, in the first term', () => {
    const one = addCourse(draft);
    const two = addCourse(one.draft);
    expect([one.code, two.code]).toEqual(['NEW1', 'NEW2']);
    expect(get(two.draft, 'NEW2')).toEqual({ code: 'NEW2', title: '', units: 3, unitType: 'academic', sharesUnitsWith: [], terms: [{ year: 1, term: 1, academicYear: '2023-2024' }], pre: [], softPre: [], coreq: [], preNotes: '' });
  });
  it('[B3] a renamed course keeps every arrow', () => {
    const d = renameCourse(draft, 'B', 'B2');
    expect([get(d, 'B2')?.pre, get(d, 'LAB')?.coreq, get(d, 'C')?.softPre, get(d, 'B')]).toEqual([['A'], ['B2'], ['B2'], undefined]);
  });
  it('[B4] removing a course removes its arrows', () => {
    const d = removeCourse(draft, 'B');
    expect([d.courses.map((c) => c.code), get(d, 'LAB')?.coreq, get(d, 'C')?.softPre]).toEqual([['A', 'LAB', 'C'], [], []]);
  });
  it('[B5] a prerequisite is added once, and a second kind replaces the first', () => {
    const d = relate(relate(draft, 'C', 'pre', 'A'), 'C', 'pre', 'A');
    expect(get(d, 'C')?.pre).toEqual(['A']);
    const changed = relate(draft, 'C', 'pre', 'B');
    expect([get(changed, 'C')?.pre, get(changed, 'C')?.softPre]).toEqual([['B'], []]);
    expect(get(unrelate(changed, 'C', 'pre', 'B'), 'C')?.pre).toEqual([]);
  });
  it('[B6] a course cannot need itself', () => {
    expect(relate(draft, 'A', 'pre', 'A')).toEqual(draft);
  });
  it('[B7] taking together and choosing one of two go both ways', () => {
    const d = relate(draft, 'A', 'sharesUnitsWith', 'C');
    expect([get(d, 'A')?.sharesUnitsWith, get(d, 'C')?.sharesUnitsWith]).toEqual([['C'], ['A']]);
    const apart = unrelate(draft, 'LAB', 'coreq', 'B');
    expect([get(apart, 'LAB')?.coreq, get(apart, 'B')?.coreq]).toEqual([[], []]);
  });
  it('[B8] moving a course changes its term and school year', () => {
    expect(get(moveCourse(draft, 'A', { year: 2, term: 3 }), 'A')?.terms).toEqual([{ year: 2, term: 3, academicYear: '2024-2025' }]);
  });
  it('[B9] moving the second copy of a course leaves the first where it is', () => {
    const twice = setTerm(draft, 'A', 1, { year: 1, term: 3 });
    expect(get(twice, 'A')?.terms.map((t) => `${t.year}-${t.term}`)).toEqual(['1-1', '1-3']);
    expect(get(moveCourse(twice, 'A#2', { year: 2, term: 1 }), 'A')?.terms.map((t) => `${t.year}-${t.term}`)).toEqual(['1-1', '2-1']);
  });
  it('[B10] a course without a first term has none, and two copies never share a term', () => {
    const twice = setTerm(draft, 'A', 1, { year: 1, term: 3 });
    expect([get(setTerm(twice, 'A', 0, null), 'A')?.terms, get(setTerm(twice, 'A', 1, null), 'A')?.terms.length, get(moveCourse(twice, 'A#2', { year: 1, term: 1 }), 'A')?.terms.length]).toEqual([[], 1, 1]);
  });
  it('[B11] a code that is taken, empty or unreadable is explained', () => {
    expect([codeProblem(draft, 'A', 'b'), codeProblem(draft, 'A', ' '), codeProblem(draft, 'A', 'A'), codeProblem(draft, 'A', 'NSTPCW2/LT2/RO2'), codeProblem(draft, 'A', '<b>')]).toEqual([
      'B is already in this flowchart.', 'Enter the code printed on the checklist.', null, null, 'Use only letters, numbers, spaces and . - / & ( )',
    ]);
  });
  it('[B12] units can be a number up to 30, or blank for not printed', () => {
    expect(['3', '1.5', '', ' 0 ', '-1', '31', 'x'].map(parseUnits)).toEqual([3, 1.5, null, 0, undefined, undefined, undefined]);
  });
  it('[B13] changes to one course leave the draft it came from alone', () => {
    expect(get(updateCourse(draft, 'A', { title: 'New' }), 'A')?.title).toBe('New');
    expect(get(draft, 'A')?.title).toBe('A title');
  });
});
