import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Heading } from './Heading';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Heading>Ready</Heading> },
  hostile: () => <Heading>{hostile.unbroken}</Heading>,
};
