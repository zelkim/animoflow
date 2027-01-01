import { useState } from 'react';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Tabs } from './Tabs';

function Example({ second = 'Checklist' }: { second?: string }) {
  const [value, setValue] = useState('a');
  return (
    <Tabs label="View" value={value} onChange={setValue} options={[{ value: 'a', label: 'Flowchart' }, { value: 'b', label: second }]}>
      {({ list, panel }) => <div className="flex flex-col items-start gap-3">{list}{panel(<Text>{value === 'a' ? 'Boxes and arrows' : 'A table per term'}</Text>)}</div>}
    </Tabs>
  );
}

export const preview: Preview = { variants: { 'Two views': () => <Example /> }, hostile: () => <Example second={hostile.longTitle} /> };
