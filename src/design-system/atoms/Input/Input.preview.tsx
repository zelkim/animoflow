import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Input } from './Input';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Input>Ready</Input> },
  hostile: () => <Input>{hostile.unbroken}</Input>,
};
