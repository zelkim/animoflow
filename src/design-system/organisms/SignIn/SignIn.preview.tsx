import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { SignIn } from './SignIn';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <SignIn>Ready</SignIn> },
  hostile: () => <SignIn>{hostile.unbroken}</SignIn>,
};
