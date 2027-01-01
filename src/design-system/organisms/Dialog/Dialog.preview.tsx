import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Dialog } from './Dialog';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Dialog>Ready</Dialog> },
  hostile: () => <Dialog>{hostile.unbroken}</Dialog>,
};
