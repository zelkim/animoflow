import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { AppShell } from './AppShell';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <AppShell>Ready</AppShell> },
  hostile: () => <AppShell>{hostile.unbroken}</AppShell>,
};
