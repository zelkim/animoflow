import { Stack } from '../Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Heading } from './Heading';

export const preview: Preview = {
  variants: {
    Sizes: () => <Stack gap="sm"><Heading level={3} size="xl">Extra large</Heading><Heading level={3} size="lg">Large</Heading><Heading level={3} size="md">Medium</Heading><Heading level={3} size="sm">Small</Heading></Stack>,
  },
  hostile: () => <Heading level={3} size="lg">{hostile.unbroken}</Heading>,
};
