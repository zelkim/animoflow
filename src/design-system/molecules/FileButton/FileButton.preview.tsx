import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { FileButton } from './FileButton';

export const preview: Preview = {
  variants: { Default: () => <FileButton accept=".json" onFile={() => {}}>Open a file</FileButton> },
  hostile: () => <FileButton accept=".json" onFile={() => {}}>{hostile.unbroken}</FileButton>,
};
