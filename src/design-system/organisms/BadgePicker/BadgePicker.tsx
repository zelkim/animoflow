import type { ReactNode } from 'react';
import type { CourseColor } from '../../lib/course-colors';

export interface BadgeOption {
  value: string;
  /** In full, such as "Passed". */
  name: string;
  /** What fits in the badge, such as "P". Left out, it shows a spinner: this is still going on. */
  short?: string;
  color: CourseColor;
}
export interface BadgePickerProps {
  label: string;
  /** For screen readers only, where something else already says it, such as a table header. */
  hideLabel?: boolean;
  value: string | null;
  options: readonly BadgeOption[];
  onChange: (value: string | null) => void;
}
export const BadgePicker = (_props: BadgePickerProps): ReactNode => null;
