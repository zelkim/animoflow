import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Panel } from './Panel';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Panel>Ready</Panel> },
  hostile: () => <Panel>{hostile.unbroken}</Panel>,
};
