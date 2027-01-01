import type { Flowchart, Moves } from './types';
export const rearrange = (chart: Flowchart, rows: Map<string, number>, _moves: Moves, _spareTerms: number) => ({ chart, rows });
