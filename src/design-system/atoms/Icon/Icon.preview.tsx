import { Stack } from '../Stack';
import type { Preview } from '../../lib/preview';
import { Icon } from './Icon';

export const preview: Preview = {
  variants: {
    Set: () => <Stack direction="row" gap="md" wrap>{(['search', 'x', 'check', 'copy', 'retry', 'external', 'chevron-down', 'info', 'success', 'warning', 'alert', 'note', 'edit', 'undo', 'share', 'comment', 'download', 'upload', 'trash', 'plus', 'minus', 'fit', 'layers', 'flow', 'sun', 'moon'] as const).map((n) => <Icon key={n} name={n} size="lg" />)}</Stack>,
  },
};
