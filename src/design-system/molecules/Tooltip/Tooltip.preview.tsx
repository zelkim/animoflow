import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Tooltip } from './Tooltip';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Tooltip>Ready</Tooltip> },
  hostile: () => <Tooltip>{hostile.unbroken}</Tooltip>,
};
