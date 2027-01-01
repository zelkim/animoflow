import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CourseBox } from './CourseBox';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <CourseBox>Ready</CourseBox> },
  hostile: () => <CourseBox>{hostile.unbroken}</CourseBox>,
};
