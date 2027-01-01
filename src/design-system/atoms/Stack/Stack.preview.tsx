import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Stack } from './Stack';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Stack>Ready</Stack> },
  hostile: () => <Stack>{hostile.unbroken}</Stack>,
};
