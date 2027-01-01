import { Stack } from '../Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Link } from './Link';

export const preview: Preview = {
  variants: {
    'In a list': () => <Link href="#link" kind="item">BSCS-ST</Link>,
    Text: () => <Link href="/design">See the design system</Link>,
    External: () => <Link href="https://docs.animo.li" external>animoAPI docs</Link>,
    Menu: () => <Stack direction="row" gap="xs"><Link href="#link" kind="nav" current>Current</Link><Link href="#button" kind="nav">Other</Link></Stack>,
  },
  hostile: () => <Link href="/design">{hostile.unbroken}</Link>,
};
