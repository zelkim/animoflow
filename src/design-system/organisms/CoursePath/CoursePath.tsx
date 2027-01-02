import type { ReactNode } from 'react';

export interface PathCourse {
  code: string;
  title?: string;
  units?: number | null | undefined;
  nonAcademic?: boolean;
  href: string;
  /** Only has to be taken, not passed. */
  soft?: boolean;
  /** A small line under the name. */
  detail?: string;
}
export interface CoursePathProps {
  /** The course in the middle. */
  course: Omit<PathCourse, 'href' | 'soft' | 'detail'>;
  before: readonly PathCourse[];
  /** Taken in the same term. */
  together?: readonly PathCourse[];
  after: readonly PathCourse[];
  /** What to say when a side has no courses. */
  noneBefore: ReactNode;
  noneAfter: ReactNode;
  /** How many courses a side shows at first. */
  first?: number;
}
export function CoursePath(_props: CoursePathProps) {
  return <div />;
}
