import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { EmptyState } from './EmptyState';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <EmptyState>Ready</EmptyState> },
  hostile: () => <EmptyState>{hostile.unbroken}</EmptyState>,
};
