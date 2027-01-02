import { Stack } from '../Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Badge } from './Badge';

export const preview: Preview = {
  variants: {
    Tones: () => <Stack direction="row" gap="sm" wrap><Badge>Draft</Badge><Badge tone="accent">Official</Badge><Badge tone="warning">Incomplete</Badge><Badge tone="danger">Rejected</Badge></Stack>,
  },
  hostile: () => <Badge tone="warning">{hostile.unbroken}</Badge>,
};
