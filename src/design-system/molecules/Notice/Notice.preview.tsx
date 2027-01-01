import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Notice } from './Notice';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Notice>Ready</Notice> },
  hostile: () => <Notice>{hostile.unbroken}</Notice>,
};
