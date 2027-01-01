import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Spinner } from './Spinner';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Spinner>Ready</Spinner> },
  hostile: () => <Spinner>{hostile.unbroken}</Spinner>,
};
