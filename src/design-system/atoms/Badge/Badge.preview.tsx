import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Badge } from './Badge';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Badge>Ready</Badge> },
  hostile: () => <Badge>{hostile.unbroken}</Badge>,
};
