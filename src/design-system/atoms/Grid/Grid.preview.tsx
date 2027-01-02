import { Box } from '../Box';
import { Text } from '../Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Grid } from './Grid';

export const preview: Preview = {
  variants: {
    Small: () => <Grid size="sm">{[1, 2, 3].map((n) => <Box key={n} surface="outline" padding="sm"><Text>Item {n}</Text></Box>)}</Grid>,
  },
  hostile: () => <Grid size="sm">{[1, 2].map((n) => <Box key={n} surface="outline" padding="sm"><Text>{hostile.unbroken}</Text></Box>)}</Grid>,
};
