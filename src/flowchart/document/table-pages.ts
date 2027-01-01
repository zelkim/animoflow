import type { ChecklistRow, ChecklistTable } from '../engine';
import { formatUnits } from '@/shared/format';
import { printedTotal } from './chart-pages';
import type { PaperColor } from './palette';
import { BOTTOM, LEGEND, MARGIN, Sheet, TOP } from './sheet';
import { wrap } from './text';
import type { Paper, PaperGrades } from './types';
import { widthOf } from './widths';

const GAP = 14;
const LEAST_WIDTH = 185;
const SIZE = 6.5;
const REQUISITES = 6;
const PAD = 2;
const TOTAL = 12;
const CODE = 46;
const UNITS = 25;
const GRADE = 42;
/** A table that starts near the bottom shows at least this many courses there. */
const TOGETHER = 3;

interface Fit {
  /** How much of the free width the names get. The rest is for requisites. */
  names: number;
  line: number;
  pad: number;
}
/** From the easiest to read to the tightest. */
const FITS: Fit[] = [{ names: 0.56, line: 7.8, pad: 1.6 }, { names: 0.64, line: 7.8, pad: 1.6 }, { names: 0.64, line: 7.2, pad: 1 }, { names: 0.65, line: 7, pad: 0.7 }];

interface Table {
  title: string;
  rows: ChecklistRow[];
  total?: string;
  gpa?: string | undefined;
}

/** The checklist, drawn in the most readable way that needs the fewest pages. */
export function tablePages(...input: [table: ChecklistTable, paper: Paper, colors: Record<string, PaperColor>, grades: PaperGrades | undefined]): Sheet[] {
  let best: Sheet[] = [];
  for (const fit of FITS) {
    const next = flow(fit, ...input);
    if (!best.length || next.length < best.length) best = next;
    if (best.length === 1) break; // no fit needs less than one page
  }
  return best;
}

/** A column per year, a table per term, then the options. What does not fit flows to the next column and page. */
function flow({ names, line: LINE, pad }: Fit, table: ChecklistTable, paper: Paper, colors: Record<string, PaperColor>, grades: PaperGrades | undefined): Sheet[] {
  const sheets = [new Sheet(paper)];
  let sheet = sheets[0] as Sheet;
  const room = sheet.width - 2 * MARGIN;
  const bottom = sheet.height - BOTTOM;
  const most = Math.floor((room + GAP) / (LEAST_WIDTH + (grades ? GRADE : 0) + GAP));
  const parts = table.years.length + (table.options.length ? 1 : 0);
  const columns = Math.min(most, Math.max(parts, 3));
  const width = (room - GAP * (columns - 1)) / columns;
  const free = width - CODE - UNITS - (grades ? GRADE : 0);
  const titleWidth = free * names;
  let column = 0;
  let y = TOP;
  const left = () => MARGIN + column * (width + GAP);
  const nextColumn = () => {
    y = TOP;
    if (++column < columns) return;
    column = 0;
    sheet = new Sheet(paper);
    sheets.push(sheet);
  };

  const wrapped = ({ course, requisites }: ChecklistRow) => ({
    code: wrap(course.code, CODE - 4, SIZE, true),
    title: wrap(course.title || 'No title', titleWidth - 6, SIZE),
    needs: wrap([...requisites.map((r) => `${r.kind}: ${r.codes.join(', ')}`), course.preNotes].filter(Boolean).join('; '), free - titleWidth - 2, REQUISITES),
  });
  const cells = new Map([...table.years.flatMap((t) => t.terms.flatMap((x) => x.rows)), ...table.options].map((r) => [r, wrapped(r)]));
  const linesOf = (r: ChecklistRow) => cells.get(r) ?? wrapped(r);
  const heightOf = (row: ChecklistRow) => {
    const { code, title, needs } = linesOf(row);
    return Math.max(code.length, title.length, needs.length) * LINE + 2 * pad;
  };
  const at = { code: PAD, title: CODE, needs: CODE + titleWidth, units: CODE + free + UNITS - PAD, grade: width - GRADE + 4 };

  const heading = (text: string) => {
    sheet.text(text, left(), y + 9, { size: 10, bold: true });
    y += 17;
  };
  const tableHead = (title: string) => {
    const x = left();
    sheet.text(title, x, y + 7, { size: 7.5, bold: true });
    y += 11;
    sheet.box(x, y, width, 10, { fill: 'band' });
    const label = (text: string, dx: number, align: 'left' | 'right' = 'left') => sheet.text(text, x + dx, y + 7.2, { size: REQUISITES, color: 'muted', align });
    label('Code', at.code);
    label('Course', at.title);
    label('Requisites', at.needs);
    label('Units', at.units, 'right');
    if (grades) label('Grade', at.grade);
    y += 10;
  };
  const row = (r: ChecklistRow, height: number) => {
    const x = left();
    const { code, title, needs } = linesOf(r);
    const color = colors[r.key];
    if (color) sheet.box(x, y, width, height, { fill: `tint-${color}` });
    const line = (i: number) => y + pad + 6 + i * LINE;
    code.forEach((t, i) => sheet.text(t, x + at.code, line(i), { size: SIZE, bold: true }));
    title.forEach((t, i) => sheet.text(t, x + at.title, line(i), { size: SIZE }));
    needs.forEach((t, i) => sheet.text(t, x + at.needs, line(i), { size: REQUISITES, color: 'muted' }));
    sheet.text(formatUnits(r.course.units, r.course.unitType === 'non-academic'), x + at.units, line(0), { size: SIZE, align: 'right' });
    if (grades) sheet.text(grades.courses[r.key] ?? '', x + at.grade, line(0), { size: SIZE, bold: true });
    y += height;
    sheet.line([{ x, y }, { x: x + width, y }], 0.4, 'rule');
  };
  const draw = ({ title, rows, total, gpa }: Table) => {
    const heights = rows.map(heightOf);
    const start = 21 + heights.slice(0, TOGETHER).reduce((a, b) => a + b, 0);
    if (y + start > bottom && y > TOP) nextColumn();
    tableHead(title);
    rows.forEach((r, i) => {
      const height = heights[i] ?? 0;
      // The total never stands in a column on its own.
      const needed = height + (total !== undefined && i === rows.length - 1 ? TOTAL : 0);
      if (y + needed > bottom) {
        nextColumn();
        tableHead(`${title}, continued`);
      }
      row(r, height);
    });
    if (total !== undefined) {
      const x = left();
      sheet.text('Total', x + at.code, y + 9, { bold: true });
      sheet.text(total, x + at.units, y + 9, { bold: true, align: 'right' });
      if (grades) sheet.text(gpa ?? '', x + at.grade, y + 9, { bold: true });
      y += TOTAL;
    }
    y += 7;
  };

  table.years.forEach(({ year, academicYear, terms }, i) => {
    if (i > 0) nextColumn();
    heading(academicYear ? `Year ${year}, ${academicYear}` : `Year ${year}`);
    for (const t of terms) draw({ title: `Term ${t.term}`, rows: t.rows, total: printedTotal(t.units, t.nonAcademicUnits), gpa: grades?.terms[`${t.year}-${t.term}`] });
  });
  if (table.options.length) {
    if (table.years.length) nextColumn();
    heading('Options');
    draw({ title: 'No fixed term', rows: table.options });
  }
  for (const s of sheets) legend(s, grades);
  return sheets;
}

function legend(sheet: Sheet, grades: PaperGrades | undefined) {
  const y = sheet.height - LEGEND;
  sheet.text('h: pass it first. s: take it first, passing is not needed. c: take it together. (3): non-academic units.', MARGIN, y, { size: SIZE, color: 'muted' });
  if (!grades) return;
  const estimate = 'An estimate from the grades a student entered';
  const right = sheet.width - MARGIN;
  sheet.text(estimate, right, y, { size: SIZE, color: 'muted', align: 'right' });
  sheet.text(grades.summary, right - widthOf(estimate, SIZE, false) - 8, y, { size: SIZE, bold: true, align: 'right' });
}
