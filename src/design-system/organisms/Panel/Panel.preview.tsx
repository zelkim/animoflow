import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Panel } from './Panel';

export const preview: Preview = {
  variants: {
    Default: () => <Panel title="My BSCS-ST" icon="layers"><Text tone="muted">Updated 2 days ago</Text></Panel>,
    "With an action": () => <Panel title="My BSA" actions={<Button size="sm">Open</Button>}><Text>Updated last week</Text></Panel>,
  },
  hostile: () => <Panel title={hostile.unbroken} icon="note" actions={<Button size="sm">Open</Button>}><Text>{hostile.unbroken}</Text></Panel>,
};
