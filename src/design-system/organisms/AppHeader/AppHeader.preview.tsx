import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { AppHeader } from './AppHeader';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <AppHeader>Ready</AppHeader> },
  hostile: () => <AppHeader>{hostile.unbroken}</AppHeader>,
};
