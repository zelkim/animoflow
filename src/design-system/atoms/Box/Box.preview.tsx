import { Text } from '../Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Box } from './Box';

export const preview: Preview = {
  variants: {
    Base: () => <Box surface="base" border padding="md"><Text>Ready</Text></Box>,
    Panel: () => <Box surface="panel" border padding="md"><Text>Ready</Text></Box>,
    Raised: () => <Box surface="raised" border padding="md"><Text>Ready</Text></Box>,
    Canvas: () => <Box surface="canvas" border padding="md"><Text>Ready</Text></Box>,
  },
  hostile: () => <Box border padding="sm"><Text>{hostile.unbroken}</Text></Box>,
};
