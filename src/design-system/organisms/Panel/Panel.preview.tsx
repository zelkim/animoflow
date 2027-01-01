import { Box } from '../../atoms/Box';
import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Panel } from './Panel';

export const preview: Preview = {
  variants: {
    Default: () => <Box surface="base" padding="md"><Panel title="Options" icon="layers"><Text>Electives go here.</Text></Panel></Box>,
    "With an action": () => <Box surface="base" padding="md"><Panel title="Notes" actions={<Button size="sm">Edit</Button>}><Text>Ask about the practicum.</Text></Panel></Box>,
  },
  hostile: () => <Box surface="base" padding="md"><Panel title={hostile.unbroken} icon="note" actions={<Button size="sm">Edit</Button>}><Text>{hostile.unbroken}</Text></Panel></Box>,
};
