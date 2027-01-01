import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Select } from './Select';

function Example({ start = null }: { start?: string | null }) {
  const [value, setValue] = useState(start);
  const options = ['123', '124', '125'].map((id) => ({ value: id, label: `ID ${id}` }));
  return <Select label="ID number" placeholder="Choose an ID" value={value} options={options} onChange={setValue} />;
}

export const preview: Preview = {
  variants: {
    'Label beside it': () => <Select label="ID number" inline value="123" options={[{ value: '123', label: 'ID 123' }]} onChange={() => {}} />,
    "Nothing chosen": () => <Example />,
    Chosen: () => <Example start="123" />,
    Disabled: () => <Select label="ID number" value="123" options={[{ value: '123', label: 'ID 123' }]} onChange={() => {}} disabled />,
  },
  hostile: () => <Select label="Program" value="x" options={[{ value: 'x', label: hostile.longTitle }]} onChange={() => {}} />,
};
