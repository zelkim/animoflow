import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Text } from '../../atoms/Text';
import { Disclosure } from './Disclosure';

export const preview: Preview = {
  variants: {
    'With an icon': () => <Disclosure title="Computer Studies (CCS)" detail="11 programs" icon="monitor"><Text>BSCS-ST</Text></Disclosure>,
    Closed: () => <Disclosure title="Computer Studies (CCS)" detail="11 programs"><Text>BSCS-ST</Text></Disclosure>,
    'Without a detail': () => <Disclosure title="Options"><Text>GEETHIC</Text></Disclosure>,
  },
  hostile: () => <Disclosure title={hostile.longTitle} detail={hostile.unbroken}><Text>{hostile.unbroken}</Text></Disclosure>,
};
