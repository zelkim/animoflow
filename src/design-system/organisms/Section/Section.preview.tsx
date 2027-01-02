import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Section } from './Section';

export const preview: Preview = {
  variants: {
    Nested: () => <Section title="Programs"><Section nested title="Computer Studies (CCS)" icon="monitor" actions="6 programs">BSCS-ST</Section></Section>,
    Default: () => <Section title="Options" description="Courses you can choose from."><Text>Electives go here.</Text></Section>,
    'With an action': () => <Section title="Notes" icon="note" actions={<Button size="sm">Edit</Button>}><Text>Ask about the practicum.</Text></Section>,
    'One after another': () => <div><Section title="Year 1"><Text>Three terms</Text></Section><Section title="Year 2"><Text>Three terms</Text></Section></div>,
  },
  hostile: () => <Section title={hostile.unbroken} description={hostile.longTitle} actions={<Button size="sm">Edit</Button>}><Text>{hostile.unbroken}</Text></Section>,
};
