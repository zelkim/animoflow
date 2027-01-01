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
    'Colored options': () => <Select label="ID number" inline value="124" options={[{ value: '', label: 'Any, show the newest', quiet: true }, { value: '123', label: 'ID 123', color: 'yellow' }, { value: '124', label: 'ID 124', color: 'orange' }]} onChange={() => {}} />,
    'No choice made': () => <Select label="ID number" inline value="" options={[{ value: '', label: 'Any, show the newest', quiet: true }, { value: '123', label: 'ID 123', color: 'yellow' }]} onChange={() => {}} />,
    'Label beside it': () => <Select label="ID number" inline value="123" options={[{ value: '123', label: 'ID 123' }]} onChange={() => {}} />,
    "Nothing chosen": () => <Example />,
    Chosen: () => <Example start="123" />,
    Disabled: () => <Select label="ID number" value="123" options={[{ value: '123', label: 'ID 123' }]} onChange={() => {}} disabled />,
  },
  hostile: () => <Select label="Program" value="x" options={[{ value: 'x', label: hostile.longTitle }]} onChange={() => {}} />,
};
