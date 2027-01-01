import { Text } from '../Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Box } from './Box';

export const preview: Preview = {
  variants: {
    Plain: () => <Box><Text>Ready</Text></Box>,
    Outline: () => <Box surface="outline" padding="md"><Text>Ready</Text></Box>,
    Object: () => <Box surface="object" padding="md"><Text>Ready</Text></Box>,
    Canvas: () => <Box surface="canvas" padding="md"><Text>Ready</Text></Box>,
  },
  hostile: () => <Box surface="outline" padding="sm"><Text>{hostile.unbroken}</Text></Box>,
};
