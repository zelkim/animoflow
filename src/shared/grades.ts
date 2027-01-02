/** What a student can enter for a course, best first. Letters are for courses without a number, and for what is not done yet. */
export const GRADES = ['4.0', '3.5', '3.0', '2.5', '2.0', '1.5', '1.0', '0.0', 'P', 'F', 'W', 'IP'] as const;
export type Grade = (typeof GRADES)[number];
const WORDS: Partial<Record<Grade, string>> = { P: 'Passed', F: 'Failed', W: 'Withdrawn', IP: 'Taking now' };
export const gradeName = (grade: Grade) => WORDS[grade] ?? grade;
/** How a course with this grade looks: passed, failed, withdrawn or going on. */
export function statusColor(grade: Grade): 'lime' | 'red' | 'orange' | 'blue' {
  if (grade === 'IP') return 'blue';
  if (grade === 'W') return 'orange';
  return grade === 'F' || grade === '0.0' ? 'red' : 'lime';
}
