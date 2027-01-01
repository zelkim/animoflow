import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { TermColumn } from './TermColumn';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <TermColumn>Ready</TermColumn> },
  hostile: () => <TermColumn>{hostile.unbroken}</TermColumn>,
};
