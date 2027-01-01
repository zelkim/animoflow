import type { ReactNode } from 'react';
import type { CourseColor } from '../../lib/course-colors';

export interface CourseTableRow {
  id: string;
  code: string;
  title: string;
  units: number | null;
  nonAcademic?: boolean;
  /** Such as "h: CCPROG1". */
  requisites?: string;
  color?: CourseColor | null;
  /** A student's own note. */
  comment?: string;
}
export interface CourseTableProps {
  /** Such as "Term 1". */
  title: string;
  rows: CourseTableRow[];
  /** The units of all rows, such as 17(3). Left out where a total says nothing. */
  total?: string;
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** One more column, such as grades. */
  extra?: { title: string; cell: (id: string) => ReactNode; total?: string };
}
export const CourseTable = (_props: CourseTableProps): ReactNode => null;
