import { Stack } from '../Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Heading } from './Heading';

export const preview: Preview = {
  variants: {
    Levels: () => <Stack gap="sm">{([1, 2, 3, 4] as const).map((l) => <Heading key={l} level={l}>Level {l}</Heading>)}</Stack>,
    Weights: () => <Stack gap="sm">{(['light', 'normal', 'semibold', 'bold', 'extrabold'] as const).map((w) => <Heading key={w} level={3} size="xl" weight={w}>{w}</Heading>)}</Stack>,
    Sizes: () => <Stack gap="sm"><Heading level={3} size="xl">Extra large</Heading><Heading level={3} size="lg">Large</Heading><Heading level={3} size="md">Medium</Heading><Heading level={3} size="sm">Small</Heading></Stack>,
  },
  hostile: () => <Heading level={3} size="lg">{hostile.unbroken}</Heading>,
};
