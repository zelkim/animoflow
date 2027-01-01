import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { FileView } from './FileView';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <FileView>Ready</FileView> },
  hostile: () => <FileView>{hostile.unbroken}</FileView>,
};
