import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Text } from './Text';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Text>Ready</Text> },
  hostile: () => <Text>{hostile.unbroken}</Text>,
};
