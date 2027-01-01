import { IconButton } from '../../atoms/IconButton';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Tooltip } from './Tooltip';

export const preview: Preview = {
  variants: {
    "Hover or focus": () => <Tooltip text="Copy link"><IconButton icon="copy" label="Copy" /></Tooltip>,
  },
  hostile: () => <Tooltip text={hostile.unbroken}><IconButton icon="info" label="Long tip" /></Tooltip>,
};
