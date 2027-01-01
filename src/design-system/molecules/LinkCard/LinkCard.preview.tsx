import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { LinkCard } from './LinkCard';

export const preview: Preview = {
  variants: { Default: () => <LinkCard href="#LinkCard" title="My BSCS-ST" detail="BSCS-ST, ID 123. 3 courses changed, last on Jan 2, 2027." /> },
  hostile: () => <LinkCard href="#LinkCard" title={hostile.unbroken} detail={hostile.longTitle} />,
};
