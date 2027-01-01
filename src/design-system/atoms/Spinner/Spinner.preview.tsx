import type { Preview } from '../../lib/preview';
import { Spinner } from './Spinner';

export const preview: Preview = {
  variants: {
    Silent: () => <Spinner />,
    Labelled: () => <Spinner label="Saving" />,
  },
};
