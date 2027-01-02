import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Link } from '../../atoms/Link';
import { Text } from '../../atoms/Text';
import { ShowMore } from './ShowMore';

const programs = ['ADV', 'APC', 'BSA', 'ENT', 'FIN', 'IBS', 'LGL', 'MGT', 'MKT'];
const links = programs.map((p) => ({ key: p, content: <Link kind="item" href="#ShowMore">{p}</Link> }));
const texts = programs.map((p) => ({ key: p, content: <Text size="xs" tone="muted">{`${p} (ID 119–125)`}</Text> }));

export const preview: Preview = {
  variants: {
    List: () => <ShowMore items={links} first={3} label="Programs" />,
    Grid: () => <ShowMore items={links} first={4} layout="grid" label="Programs in columns" />,
    'Side by side': () => <ShowMore items={texts} first={5} layout="flow" label="Programs side by side" />,
    'Everything fits': () => <ShowMore items={links.slice(0, 2)} first={3} label="Two programs" />,
  },
  hostile: () => <ShowMore items={[hostile.longTitle, hostile.unbroken, 'X'].map((t) => ({ key: t, content: <Text>{t}</Text> }))} first={2} layout="flow" label="Long texts" />,
};
