import type { Program } from '@/shared/animoapi';
export interface Group { college: string; title: string; programs: { program: string; ids: string; href: string }[] }
export const allIds = (_p: Program[]): string[] => [];
export const filterPrograms = (_p: Program[], _query: string, _id: string): Group[] => [];
