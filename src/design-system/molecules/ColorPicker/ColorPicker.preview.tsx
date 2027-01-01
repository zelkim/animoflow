import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { ColorPicker } from './ColorPicker';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <ColorPicker>Ready</ColorPicker> },
  hostile: () => <ColorPicker>{hostile.unbroken}</ColorPicker>,
};
