import type { ApiCourse } from '@/shared/animoapi';
import type { Used } from './facts';

/** A program, and the year and term it takes the course. */
export interface Taking extends Used {
  when: string;
}
export const takenOf = (_course: ApiCourse): string => '';
export const byCollege = (_course: ApiCourse, _programs: Used[]): { college: string; programs: Taking[] }[] => [];
export const otherUnits = (_course: ApiCourse): string => '';
export const eitherOf = (_course: ApiCourse): string[] => [];
