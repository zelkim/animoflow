import { IconButton } from '../../atoms/IconButton';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { AppHeader } from './AppHeader';

const links = [{ label: 'Programs', href: '/' }, { label: 'Design', href: '/design' }];

export const preview: Preview = {
  variants: {
    Default: () => <AppHeader links={links} current="/design" actions={<IconButton icon="moon" label="Example theme switch" />} />,
  },
  hostile: () => <AppHeader links={[...links, { label: hostile.unbroken, href: '/x' }]} current="/x" />,
};
