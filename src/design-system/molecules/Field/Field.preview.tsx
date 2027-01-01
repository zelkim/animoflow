import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Field } from './Field';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Field>Ready</Field> },
  hostile: () => <Field>{hostile.unbroken}</Field>,
};
