import type { PaperChoices, PaperColor } from '../document';
import type { Marks } from './to-react-flow';

export type FileType = 'pdf' | 'png';

export const colorsOf = (marks: Marks): Record<string, PaperColor> =>
  Object.fromEntries(Object.entries(marks).flatMap(([key, { color, fromGrade }]) => (color && !fromGrade ? [[key, color]] : [])));

export function fileNames(program: string, id: string, type: FileType, pages: number): string[] {
  const safe = program.replace(/[^\p{L}\p{N}.]+/gu, '-').replace(/^-|-$/g, '');
  const name = `${safe}-${id}`;
  if (type === 'pdf' || pages === 1) return [`${name}.${type}`];
  return Array.from({ length: pages }, (_, i) => `${name}-page-${i + 1}.${type}`);
}

/** Turns a half on or off. One of them always stays. */
export function withHalf(choices: PaperChoices, half: 'flowchart' | 'checklist', on: boolean): PaperChoices {
  const next = { ...choices, [half]: on };
  return next.flowchart || next.checklist ? next : choices;
}
/** Apart from the others, because these colors tell who passed what. */
export const gradeColorsOf = (marks: Marks): Record<string, PaperColor> =>
  Object.fromEntries(Object.entries(marks).flatMap(([key, { color, fromGrade }]) => (color && fromGrade ? [[key, color]] : [])));
