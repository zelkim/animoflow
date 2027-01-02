import { compose, PAPERS, type Page, type Paper } from '../src/flowchart/document';
import { layout, PAPER_BOX } from '../src/flowchart/engine';
import { allChecklists, problems } from './sweep';
import { widthOf } from '../src/flowchart/document/widths';

const SMALLEST = 6;
/** Every page keeps this much free on all sides: printers cannot reach the edge. */
const EDGE = 18;

/** What is wrong with a finished page, one line per problem. */
function onPage({ width, height, shapes }: Page): string[] {
  const out: string[] = [];
  const words: { text: string; x: number; y: number; right: number; bottom: number }[] = [];
  const inside = (what: string, x: number, y: number, right: number, bottom: number) => {
    if (x < EDGE - 0.1 || y < EDGE - 0.1 || right > width - EDGE + 0.1 || bottom > height - EDGE + 0.1) out.push(`${what} runs off the page`);
  };
  for (const s of shapes) {
    if (s.kind === 'text') {
      if (s.size < SMALLEST - 0.001) out.push(`"${s.text}" is ${s.size.toFixed(2)} pt`);
      const w = widthOf(s.text, s.size, s.bold);
      const x = s.align === 'left' ? s.x : s.align === 'right' ? s.x - w : s.x - w / 2;
      // Capitals and digits are about 0.72 of the size tall. Tails are left out.
      const word = { text: s.text, x, y: s.y - 0.72 * s.size, right: x + w, bottom: s.y };
      inside(`"${s.text}"`, word.x, word.y, word.right, word.bottom);
      words.push(word);
    } else if (s.kind === 'box') inside('a box', s.x, s.y, s.x + s.width, s.y + s.height);
    else for (const p of s.points) inside('a line', p.x, p.y, p.x, p.y);
  }
  words.sort((a, b) => a.y - b.y);
  words.forEach((a, i) => {
    for (let j = i + 1; j < words.length; j++) {
      const b = words[j];
      if (!b || b.y >= a.bottom - 0.1) break;
      if (a.x < b.right - 0.1 && b.x < a.right - 0.1) out.push(`"${a.text}" and "${b.text}" overlap`);
    }
  });
  return out;
}

const options = { flowchart: true, checklist: true, colors: true, grades: true };
/** Composes one share of all checklists on both papers and lists every problem, with the program it is in. */
export function sweepPaper(share: number, of: number) {
  const mine = allChecklists().filter((_, i) => i % of === share);
  let pages = 0;
  const found = mine.flatMap((c) => {
    const keys = Object.fromEntries(c.courses.map((x) => [x.code, 'Taking now']));
    const grades = { courses: keys, terms: {}, summary: '100 of 200 units passed, GPA 3.123' };
    const drawn = (Object.keys(PAPERS) as Paper[]).flatMap((paper) => compose({ checklist: c, programName: 'Bachelor of Arts in International Studies Major in European Studies and Bachelor of Science in Management of Financial Institutions', grades, date: 'September 28, 2027' }, { ...options, paper }).flatMap((p) => (pages++, onPage(p).map((m) => `${paper}: ${m}`))));
    return [...problems(c, layout(c, { paper: true }), PAPER_BOX, 1.2), ...drawn].map((p) => `${c.program} ${c.batchId}: ${p}`);
  });
  return { enough: pages >= mine.length * 2, found: found.slice(0, 20) };
}
