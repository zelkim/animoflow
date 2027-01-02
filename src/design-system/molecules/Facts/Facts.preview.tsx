import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Facts } from './Facts';

export const preview: Preview = {
  variants: {
    Plain: () => <Facts items={[{ label: 'Units', value: '3' }, { label: 'Taken', value: 'Year 1, Term 2' }, { label: 'On checklists', value: 'ID 119 to 125' }]} />,
    'With a detail': () => <Facts items={[{ label: 'Units', value: '2', detail: '3 on ID 121–122' }, { label: 'Programs', value: '240', detail: 'in 6 colleges' }]} />,
  },
  hostile: () => <Facts items={[{ label: hostile.longTitle, value: hostile.unbroken, detail: hostile.longTitle }, { label: 'Units', value: '3' }]} />,
};
