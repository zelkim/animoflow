import { Text } from '../Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Box } from './Box';

export const preview: Preview = {
  variants: {
    Base: () => <Box surface="base" padding="md"><Text>Ready</Text></Box>,
    Panel: () => <Box surface="panel" padding="md"><Text>Ready</Text></Box>,
    Raised: () => <Box surface="raised" padding="md"><Text>Ready</Text></Box>,
    Canvas: () => <Box surface="canvas" padding="md"><Text>Ready</Text></Box>,
  },
  hostile: () => <Box surface="raised" padding="sm"><Text>{hostile.unbroken}</Text></Box>,
};
