import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { only, say, spot } from '../../../tests/printed';
import { layout, toChecklist, type Checklist } from '../engine';
import { tablePages } from './table-pages';
import type { PaperColor } from './palette';
import type { Page, PaperGrades } from './types';

const draw = (c: Checklist, colors: Record<string, PaperColor> = {}, grades?: PaperGrades, paper: 'long' | 'a4' = 'long') => tablePages(toChecklist(layout(c, { paper: true })), paper, colors, grades);
const many = (term: string, n: number, more = {}) => Array.from({ length: n }, (_, i) => course(`C${term.replace('-', '')}${String(i).padStart(2, '0')}`, term, { title: 'Short name', ...more }));
const small = checklist(course('AAA', '1-1', { title: 'First' }), course('BBB', '1-2', { title: 'Second', pre: ['AAA'] }), course('CCC', '2-1', { title: 'Third' }));
const at = (page: Page, text: string) => {
  const t = say(page, text);
  if (!t) throw new Error(`${text} is not on the page`);
  return { ...t, ...spot(t) };
};

describe('a printed checklist', () => {
  const [page] = draw(small);
  if (!page) throw new Error('no page');
  it('[I1] every year starts a column of its own, at the top', () => {
    const [one, two] = [at(page, 'Year 1, 2023-2024'), at(page, 'Year 2, 2024-2025')];
    expect([one.left, one.y === two.y, two.left > one.left + 185]).toEqual([24, true, true]);
    expect([at(page, 'AAA').left < two.left, at(page, 'BBB').left < two.left, at(page, 'CCC').left >= two.left]).toEqual([true, true, true]);
    expect(at(page, 'BBB').y).toBeGreaterThan(at(page, 'AAA').y);
  });
  it('[I2] what is in a row stands under its heading, on one line', () => {
    const head = (text: string) => only(page, 'text').filter((t) => t.text === text).map((t) => ({ ...t, ...spot(t) }))[1]; // the second table
    const row = at(page, 'BBB');
    expect([at(page, 'Second').y, at(page, 'h: AAA').y]).toEqual([row.y, row.y]);
    expect([head('Code')?.left, head('Course')?.left, head('Requisites')?.left]).toEqual([row.left, at(page, 'Second').left, at(page, 'h: AAA').left]);
    const units = only(page, 'text').filter((t) => t.text === '3' && t.align === 'right').map((t) => spot(t).right);
    expect(units.every((x, _, all) => [0, 1].some(() => all.filter((o) => Math.abs(o - x) < 0.01).length >= 2))).toBe(true);
    expect(head('Units') && units.some((x) => Math.abs(x - (head('Units')?.right ?? 0)) < 0.01)).toBe(true);
  });
  it('[I3] the color of a course fills its whole row and nothing else', () => {
    const [tinted] = draw(small, { BBB: 'pink' });
    if (!tinted) throw new Error('no page');
    const fills = only(tinted, 'box').filter((b) => b.fill?.startsWith('tint-'));
    const band = only(tinted, 'box').filter((b) => b.fill === 'band')[1];
    const row = at(tinted, 'BBB');
    expect(fills).toHaveLength(1);
    expect([fills[0]?.x, fills[0]?.width]).toEqual([band?.x, band?.width]);
    expect([(fills[0]?.y ?? 0) < row.top, (fills[0]?.y ?? 0) + (fills[0]?.height ?? 0) > row.bottom, (fills[0]?.height ?? 99) < 14]).toEqual([true, true, true]);
  });
  it('[I4] a term too long for its column goes on in the next, under a heading that says so', () => {
    const pages = draw(checklist(...many('1-1', 60)));
    const [p] = pages;
    if (!p) throw new Error('no page');
    expect([pages.length, say(p, 'Term 1') !== undefined, say(p, 'Term 1, continued') !== undefined]).toEqual([1, true, true]);
    const next = at(p, 'Term 1, continued');
    expect(only(p, 'text').filter((t) => /^C11\d\d$/.test(t.text) && t.x > next.left).length).toBeGreaterThan(0);
    expect(only(p, 'text').filter((t) => /^C11\d\d$/.test(t.text))).toHaveLength(60);
  });
  it('[I5] the total is never in a column without a course above it', () => {
    for (let n = 20; n < 75; n++)
      for (const p of draw(checklist(...many('1-1', n))))
        for (const total of only(p, 'text').filter((t) => t.text === 'Total')) expect(only(p, 'text').some((t) => /^C11\d\d$/.test(t.text) && Math.abs(t.x - total.x) < 0.01 && t.y < total.y)).toBe(true);
  });
  it('[I6] a term near the bottom moves to the next column instead of leaving one or two courses behind', () => {
    for (let n = 20; n < 45; n++) {
      const [p] = draw(checklist(...many('1-1', n), ...many('1-2', 8)));
      if (!p) throw new Error('no page');
      const title = at(p, 'Term 2');
      const beside = only(p, 'text').filter((t) => /^C12\d\d$/.test(t.text) && t.y > title.y && Math.abs(t.x - title.left) < 4);
      expect(beside.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('[I7] what does not fit continues on another page', () => {
    const pages = draw(checklist(...[1, 2, 3, 4, 5, 6].map((y) => course(`Y${y}`, `${y}-1`))), {}, undefined, 'a4');
    expect(pages.map((p) => only(p, 'text').filter((t) => /^Y\d$/.test(t.text)).map((t) => t.text))).toEqual([['Y1', 'Y2', 'Y3', 'Y4'], ['Y5', 'Y6']]);
    expect(pages.every((p) => only(p, 'text').some((t) => t.text.startsWith('h: pass it first')))).toBe(true);
  });
  it('[I8] grades stand in a column right of the units, and a term without any has none', () => {
    const [p] = draw(small, {}, { courses: { AAA: '3.5' }, terms: { '1-1': '3.500' }, summary: '3 of 9 units passed' });
    if (!p) throw new Error('no page');
    const [grade, gpa, code] = [at(p, '3.5'), at(p, '3.500'), at(p, 'AAA')];
    expect([grade.y, grade.left]).toEqual([code.y, gpa.left]);
    expect(grade.left).toBeGreaterThan(spot(only(p, 'text').find((t) => t.text === 'Units') ?? grade).right);
    expect([at(p, '3 of 9 units passed').right < at(p, 'An estimate from the grades a student entered').left, at(p, '3 of 9 units passed').y]).toEqual([true, at(p, 'An estimate from the grades a student entered').y]);
  });
  it('[I9] a name that takes more lines makes its row taller, and a course without a name says so', () => {
    const [p] = draw(checklist(course('AAA', '1-1', { title: 'A very long name that cannot fit on one single line of a narrow column' }), course('BBB', '1-1', { title: '' }), course('CCC', '1-1', { title: 'x' })));
    if (!p) throw new Error('no page');
    const [a, b, c] = [at(p, 'AAA').y, at(p, 'BBB').y, at(p, 'CCC').y];
    expect(b - a).toBeGreaterThan((c - b) * 1.5);
    expect(at(p, 'No title').y).toBe(b);
  });
});
