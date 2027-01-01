import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Link } from './Link';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Link>Ready</Link> },
  hostile: () => <Link>{hostile.unbroken}</Link>,
};
