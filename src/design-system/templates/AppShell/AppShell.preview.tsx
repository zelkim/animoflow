import { Link } from '../../atoms/Link';
import { Stack } from '../../atoms/Stack';
import { Text } from '../../atoms/Text';
import { Box } from '../../atoms/Box';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { AppHeader } from '../../organisms/AppHeader';
import { AppShell } from './AppShell';

const header = <AppHeader links={[{ label: 'Design', href: '/design' }]} current="" />;
const sidebar = <Stack gap="xs"><Link href="#one" kind="nav" current>One</Link><Link href="#two" kind="nav">Two</Link></Stack>;

export const preview: Preview = {
  variants: {
    'With side navigation': () => <AppShell header={header} sidebar={sidebar}><Box padding="lg"><Text>Content</Text></Box></AppShell>,
    'Without side navigation': () => <AppShell header={header}><Box padding="lg"><Text>Content</Text></Box></AppShell>,
  },
  hostile: () => <AppShell header={header} sidebar={<Link href="#one" kind="nav">{hostile.unbroken}</Link>}><Box padding="lg"><Text>{hostile.unbroken}</Text></Box></AppShell>,
};
