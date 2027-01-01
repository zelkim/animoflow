import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { IconButton } from './IconButton';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <IconButton>Ready</IconButton> },
  hostile: () => <IconButton>{hostile.unbroken}</IconButton>,
};
