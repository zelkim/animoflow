import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { TextArea } from './TextArea';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <TextArea>Ready</TextArea> },
  hostile: () => <TextArea>{hostile.unbroken}</TextArea>,
};
