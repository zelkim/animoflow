import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { SearchField } from './SearchField';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <SearchField>Ready</SearchField> },
  hostile: () => <SearchField>{hostile.unbroken}</SearchField>,
};
