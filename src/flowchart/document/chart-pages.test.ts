import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checklist, course } from '../../../tests/course';
import { courseBoxes, only, say, spot } from '../../../tests/printed';
import { layout, type Checklist } from '../engine';
import { chartPages } from './chart-pages';
import type { Page } from './types';

const st: Checklist = JSON.parse(readFileSync(new URL('../../../tests/contracts/checklist-BSCS-ST-123.json', import.meta.url), 'utf8'));
const scene = layout(st, { paper: true });
const draw = (c: Checklist, paper: 'long' | 'a4' = 'long') => chartPages(layout(c, { paper: true }), paper, {});
const first = (pages: Page[]) => pages[0] as Page;
const page = first(chartPages(scene, 'long', {}));
const near = (a: number, b: number) => Math.abs(a - b) < 0.05;
/** The legend has sample arrows of its own, below the chart. */
const inChart = (p: Page) => p.height - 50;
const heads = (p: Page) => only(p, 'head').filter((h) => (h.points[0]?.y ?? 0) < inChart(p));
const arrows = (p: Page) => only(p, 'line').filter((l) => l.color === 'wire' && (l.points[0]?.y ?? 0) < inChart(p));

describe('a printed flowchart', () => {
  it('[I1] every arrow head touches the side of a box and points at it', () => {
    const wrong = heads(page).filter(({ points: [tip, back] }) => !courseBoxes(page).some((b) => tip && back && tip.y > b.y && tip.y < b.y + b.height && ((near(tip.x, b.x) && back.x < tip.x) || (near(tip.x, b.x + b.width) && back.x > tip.x))));
    expect([heads(page).length, wrong]).toEqual([scene.lines.length, []]);
  });
  it('[I2] every arrow leaves the right side of a box, turns at right angles and runs through no box', () => {
    const wrong = arrows(page).filter(({ points }) => {
      const start = points[0];
      const leaves = courseBoxes(page).some((b) => start && near(start.x, b.x + b.width) && start.y > b.y && start.y < b.y + b.height);
      const clean = points.slice(1).every((q, i) => {
        const p = points[i] ?? q;
        const through = courseBoxes(page).some((b) => Math.min(p.x, q.x) < b.x + b.width - 0.1 && Math.max(p.x, q.x) > b.x + 0.1 && Math.min(p.y, q.y) < b.y + b.height - 0.1 && Math.max(p.y, q.y) > b.y + 0.1);
        return (near(p.x, q.x) || near(p.y, q.y)) && !through;
      });
      return !leaves || !clean;
    });
    expect([arrows(page).length, wrong]).toEqual([scene.lines.length, []]);
  });
  it('[I3] only soft prerequisites are dotted', () => {
    expect(arrows(page).filter((l) => l.dotted).length).toBe(scene.lines.filter((l) => l.kind === 'soft').length);
  });
  it('[I4] every box holds its code on the left and its units in the middle of a cell on the right', () => {
    const boxes = courseBoxes(page);
    expect(boxes.length).toBe(scene.boxes.length);
    boxes.forEach((b, i) => {
      const inside = only(page, 'text').filter((t) => t.y > b.y && t.y < b.y + b.height && spot(t).left > b.x && spot(t).right < b.x + b.width);
      const [units, code] = [inside.find((t) => !t.bold), inside.find((t) => t.bold)];
      const wall = only(page, 'line').find((l) => l.color === 'ink' && l.points.every((p) => p.x > b.x && p.x < b.x + b.width && p.y >= b.y - 0.01 && p.y <= b.y + b.height + 0.01))?.points[0]?.x ?? 0;
      if (!units || !code) throw new Error(`box ${i} is not complete`);
      expect(code.text).toBe(scene.boxes[i]?.code);
      expect(spot(code).right).toBeLessThan(wall);
      expect((spot(units).left + spot(units).right) / 2).toBeCloseTo((wall + b.x + b.width) / 2);
      for (const t of inside) expect((spot(t).top + spot(t).bottom) / 2).toBeCloseTo(b.y + b.height / 2, 0);
    });
  });
  it('[I5] uses the whole page: from side to side, and down to the legend', () => {
    const bands = only(page, 'box').filter((b) => b.fill === 'band');
    expect([bands[0]?.x, (bands.at(-1)?.x ?? 0) + (bands.at(-1)?.width ?? 0)].map((x) => (x ?? 0).toFixed(1))).toEqual(['24.5', '983.5']);
    const lowest = Math.max(...only(page, 'box').map((b) => b.y + b.height));
    expect([lowest <= page.height - 52 + 0.01, lowest > page.height - 75]).toEqual([true, true]);
  });
  it('[I6] a band over every year covers its three terms, and every other term is striped', () => {
    const boxes = only(page, 'box');
    const [bands, stripes] = [boxes.filter((b) => b.fill === 'band'), boxes.filter((b) => b.fill === 'stripe')];
    expect([bands.length, stripes.length]).toEqual([4, 6]);
    for (const [i, band] of bands.entries()) {
      const terms = only(page, 'text').filter((t) => t.text.startsWith('Term ') && t.x > band.x && t.x < band.x + band.width);
      expect(terms.map((t) => t.text)).toEqual(['Term 1', 'Term 2', 'Term 3']);
      const title = only(page, 'text').find((t) => t.text.startsWith(`Year ${i + 1}, 20`));
      expect(title?.x).toBeCloseTo(band.x + band.width / 2);
    }
    for (const [i, c] of scene.columns.entries()) {
      const mine = courseBoxes(page).filter((_, n) => scene.boxes[n]?.column === i);
      const term = only(page, 'text').filter((t) => t.text.startsWith('Term '))[i];
      const total = only(page, 'text').find((t) => t.bold && t.align === 'center' && near(t.x, term?.x ?? 0) && t.y > page.height - 80);
      expect(total?.text).toBe(c.nonAcademicUnits ? `${c.units}(${c.nonAcademicUnits})` : `${c.units}`);
      expect(mine.every((b) => b.x < (term?.x ?? 0) && b.x + b.width > (term?.x ?? 0) && b.y > (term?.y ?? 0))).toBe(true);
    }
  });
  it('[I7] a tiny program is not blown up', () => {
    const [box] = courseBoxes(first(draw(checklist(course('A', '1-1')))));
    expect([box?.width, box?.height].map((n) => Math.round((n ?? 0) * 10) / 10)).toEqual([82.8, 27]);
  });
  it('[I8] a code too long for one line breaks at a slash, and both lines stay in the box', () => {
    const p = first(draw(checklist(course('NSTPCW1/LT1/RO1', '1-1'))));
    const [box] = courseBoxes(p);
    const lines = ['NSTPCW1/', 'LT1/RO1'].map((t) => say(p, t));
    for (const t of lines) {
      if (!t || !box) throw new Error('a line is missing');
      expect([spot(t).left > box.x, spot(t).right < box.x + box.width, spot(t).top > box.y, spot(t).bottom < box.y + box.height]).toEqual([true, true, true, true]);
    }
    expect((lines[1]?.y ?? 0) - (lines[0]?.y ?? 0)).toBeGreaterThan(0.72 * (lines[0]?.size ?? 0));
  });
  it('[I9] a course without units has no cell for them', () => {
    const p = first(draw(checklist(course('A', '1-1', { units: null, unitType: null }))));
    expect([only(p, 'line').filter((l) => l.color === 'ink').length, only(p, 'text').some((t) => t.text === 'not set')]).toEqual([0, false]);
  });
  it('[I10] the legend explains only what is on the page', () => {
    const words = (p: Page) => only(p, 'text').filter((t) => t.y > inChart(p)).map((t) => t.text);
    expect(words(page)).toEqual(['Pass it first', 'Take it first, passing is not needed', '(3) Non-academic units']);
    expect(words(first(draw(checklist(course('A', '1-1'), course('B', '1-2', { pre: ['A'] })))))).toEqual(['Pass it first']);
    const samples = only(page, 'line').filter((l) => l.color === 'wire' && (l.points[0]?.y ?? 0) > inChart(page));
    expect(samples.map((l) => l.dotted)).toEqual([false, true]);
  });
  it('[I11] an arrow to another page runs to the edge of one and goes on from the edge of the next', () => {
    const years = [1, 2, 3, 4, 5, 6, 7];
    const long = checklist(...years.flatMap((y) => [1, 2, 3].flatMap((t) => [1, 2, 3].map((n) => course(`C${y}${t}${n}ABC`, `${y}-${t}`, { pre: y > 1 ? [`C${y - 1}${t}${n}ABC`] : [] })))));
    const pages = draw(long, 'a4');
    const links = layout(long, { paper: true }).lines.length;
    expect(pages.length).toBe(2);
    expect(pages.reduce((n, p) => n + heads(p).length, 0)).toBe(links);
    const sides = pages.map((p) => {
      const bands = only(p, 'box').filter((b) => b.fill === 'band');
      const [left, right] = [(bands[0]?.x ?? 0) - 0.5, (bands.at(-1)?.x ?? 0) + (bands.at(-1)?.width ?? 0) + 0.5];
      const xs = arrows(p).flatMap((l) => l.points.map((q) => q.x));
      return { out: arrows(p).filter((l) => near(l.points.at(-1)?.x ?? 0, right)).length, in: arrows(p).filter((l) => near(l.points[0]?.x ?? 0, left)).length, inside: Math.min(...xs) >= left - 0.01 && Math.max(...xs) <= right + 0.01 };
    });
    expect(sides[0]?.out).toBeGreaterThan(0);
    expect([sides[0]?.in, sides[1]?.in, sides[1]?.out]).toEqual([0, sides[0]?.out, 0]);
    expect(sides.every((s) => s.inside)).toBe(true);
    expect(pages.map((p) => courseBoxes(p).length).reduce((a, b) => a + b)).toBe(63);
  });
});
