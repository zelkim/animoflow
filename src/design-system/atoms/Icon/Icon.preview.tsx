import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Icon } from './Icon';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Icon>Ready</Icon> },
  hostile: () => <Icon>{hostile.unbroken}</Icon>,
};
