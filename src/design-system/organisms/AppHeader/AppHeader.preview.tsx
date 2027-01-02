import type { ReactNode } from 'react';
import { IconButton } from '../../atoms/IconButton';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { AppHeader } from './AppHeader';

const links = [{ label: 'Programs', href: '/', icon: 'graduation-cap' }, { label: 'Design', href: '/design', icon: 'brush' }] as const;
/** Keeps the bar of a phone inside its preview. */
const Frame = ({ children }: { children: ReactNode }) => <div className="relative contain-layout max-md:pb-tabbar">{children}</div>;

export const preview: Preview = {
  variants: {
    Default: () => <Frame><AppHeader links={links} current="/design" actions={<IconButton icon="moon" label="Example theme switch" />} /></Frame>,
  },
  hostile: () => <Frame><AppHeader links={[...links, { label: hostile.unbroken, href: '/x' }]} current="/x" /></Frame>,
};
