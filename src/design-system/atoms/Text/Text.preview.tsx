import { Stack } from '../Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Text } from './Text';

export const preview: Preview = {
  variants: {
    Tones: () => <Stack gap="xs">{(['ink', 'body', 'muted', 'accent', 'warning', 'danger'] as const).map((t) => <Text key={t} tone={t}>Tone: {t}</Text>)}</Stack>,
    Sizes: () => <Stack gap="xs">{(['xs', 'sm', 'md', 'lg'] as const).map((s) => <Text key={s} size={s}>Size: {s}</Text>)}</Stack>,
    Weights: () => <Stack gap="xs">{(['normal', 'medium', 'semibold', 'bold'] as const).map((w) => <Text key={w} weight={w}>Weight: {w}</Text>)}</Stack>,
    Code: () => <Text weight="semibold" tone="ink">CCPROG1</Text>,
  },
  hostile: () => <Stack gap="sm"><Text>{hostile.unbroken}</Text><Text lines={2}>{hostile.longTitle}</Text></Stack>,
};
