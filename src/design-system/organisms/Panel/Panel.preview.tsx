import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Panel } from './Panel';

export const preview: Preview = {
  variants: {
    Default: () => <Panel title="Options" icon="layers"><Text>Electives go here.</Text></Panel>,
    "With an action": () => <Panel title="Notes" actions={<Button size="sm">Edit</Button>}><Text>Ask about the practicum.</Text></Panel>,
  },
  hostile: () => <Panel title={hostile.unbroken} icon="note" actions={<Button size="sm">Edit</Button>}><Text>{hostile.unbroken}</Text></Panel>,
};
