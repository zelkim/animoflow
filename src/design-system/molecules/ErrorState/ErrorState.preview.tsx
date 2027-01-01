import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { ErrorState } from './ErrorState';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <ErrorState>Ready</ErrorState> },
  hostile: () => <ErrorState>{hostile.unbroken}</ErrorState>,
};
