import type { Preview } from '../../lib/preview';
import { Skeleton } from './Skeleton';

export const preview: Preview = {
  variants: {
    Text: () => <Skeleton shape="text" count={3} />,
    Courses: () => <Skeleton shape="course" count={4} />,
    Rows: () => <Skeleton shape="row" count={2} />,
  },
};
