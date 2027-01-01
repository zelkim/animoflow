import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Grid } from './Grid';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Grid>Ready</Grid> },
  hostile: () => <Grid>{hostile.unbroken}</Grid>,
};
