import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Select } from './Select';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Select>Ready</Select> },
  hostile: () => <Select>{hostile.unbroken}</Select>,
};
