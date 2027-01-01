import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Skeleton } from './Skeleton';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Skeleton>Ready</Skeleton> },
  hostile: () => <Skeleton>{hostile.unbroken}</Skeleton>,
};
