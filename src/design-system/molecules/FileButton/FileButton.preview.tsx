import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { FileButton } from './FileButton';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <FileButton>Ready</FileButton> },
  hostile: () => <FileButton>{hostile.unbroken}</FileButton>,
};
