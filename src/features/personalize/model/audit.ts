import type { Scene } from '@/flowchart/engine';
import type { Version } from './version';

export interface Audit {
  /** Courses with any grade. */
  graded: number;
  passed: { units: number; nonAcademicUnits: number };
  total: { units: number; nonAcademicUnits: number };
  /** null while no course has a number. */
  gpa: number | null;
  /** By "year-term". Only terms with a number. */
  terms: Record<string, number>;
}
export const audit = (_scene: Pick<Scene, 'columns' | 'boxes'>, _version: Version): Audit => ({ graded: 0, passed: { units: 0, nonAcademicUnits: 0 }, total: { units: 0, nonAcademicUnits: 0 }, gpa: null, terms: {} });
export const formatGpa = (_gpa: number): string => '';
