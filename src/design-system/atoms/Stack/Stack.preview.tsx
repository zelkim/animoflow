import { Badge } from '../Badge';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Stack } from './Stack';

export const preview: Preview = {
  variants: {
    Row: () => <Stack direction="row" gap="sm"><Badge>One</Badge><Badge>Two</Badge></Stack>,
    'Stacked on phones': () => <Stack direction="row" gap="sm" stacked="phone"><Badge>One</Badge><Badge>Two</Badge></Stack>,
    Column: () => <Stack gap="sm" align="start"><Badge>One</Badge><Badge>Two</Badge></Stack>,
  },
  hostile: () => <Stack direction="row" gap="sm" wrap><Badge>{hostile.unbroken}</Badge><Badge>{hostile.unbroken}</Badge></Stack>,
};
