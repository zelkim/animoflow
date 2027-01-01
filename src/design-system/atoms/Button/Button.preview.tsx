import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Button } from './Button';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Button>Ready</Button> },
  hostile: () => <Button>{hostile.unbroken}</Button>,
};
