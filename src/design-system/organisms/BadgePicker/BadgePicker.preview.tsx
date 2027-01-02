import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { BadgePicker, type BadgeOption } from './BadgePicker';

const grades: BadgeOption[] = [
  ...['4.0', '3.5', '3.0', '2.5', '2.0', '1.5', '1.0'].map((g): BadgeOption => ({ value: g, name: g, short: g, color: 'lime' })),
  { value: '0.0', name: '0.0', short: '0.0', color: 'red' },
  { value: 'P', name: 'Passed', short: 'P', color: 'lime' }, { value: 'F', name: 'Failed', short: 'F', color: 'red' },
  { value: 'W', name: 'Withdrawn', short: 'W', color: 'orange' }, { value: 'IP', name: 'Taking now', color: 'blue' },
];
function Example({ start = null, label = 'Grade', options = grades }: { start?: string | null; label?: string; options?: BadgeOption[] }) {
  const [value, setValue] = useState(start);
  return <BadgePicker label={label} value={value} options={options} onChange={setValue} />;
}
export const preview: Preview = {
  variants: { Empty: () => <Example />, Passed: () => <Example start="3.5" />, Failed: () => <Example start="F" />, Withdrawn: () => <Example start="W" />, 'Going on': () => <Example start="IP" /> },
  hostile: () => <Example label={hostile.longTitle} start="x" options={[{ value: 'x', name: `XXXX ${hostile.unbroken}`, short: 'XXXX', color: 'pink' }]} />,
};
