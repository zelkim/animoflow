import type { Preview } from '../../lib/preview';
import { IconButton } from './IconButton';

export const preview: Preview = {
  variants: {
    Default: () => <IconButton icon="x" label="Close" />,
    On: () => <IconButton icon="moon" label="Example switch" pressed />,
    Busy: () => <IconButton icon="retry" label="Refresh" pending />,
    Disabled: () => <IconButton icon="copy" label="Copy" disabled />,
  },
};
