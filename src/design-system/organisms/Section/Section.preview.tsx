import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Section } from './Section';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <Section>Ready</Section> },
  hostile: () => <Section>{hostile.unbroken}</Section>,
};
