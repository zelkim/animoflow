import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CanvasPage } from './CanvasPage';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <CanvasPage>Ready</CanvasPage> },
  hostile: () => <CanvasPage>{hostile.unbroken}</CanvasPage>,
};
