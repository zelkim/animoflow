import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Box } from './Box';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Box>Ready</Box> },
  hostile: () => <Box>{hostile.unbroken}</Box>,
};
