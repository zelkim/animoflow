import type { PaperChoices, PaperColor } from '../document';
import type { Marks } from './to-react-flow';

export type FileType = 'pdf' | 'png';
export const colorsOf = (_marks: Marks): Record<string, PaperColor> => ({});
export const fileNames = (_program: string, _id: string, _type: FileType, _pages: number): string[] => [];
/** Turns a half on or off. One of them always stays. */
export const withHalf = (choices: PaperChoices, _half: 'flowchart' | 'checklist', _on: boolean): PaperChoices => choices;
