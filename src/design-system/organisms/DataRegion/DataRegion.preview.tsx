import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { DataRegion } from './DataRegion';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <DataRegion>Ready</DataRegion> },
  hostile: () => <DataRegion>{hostile.unbroken}</DataRegion>,
};
