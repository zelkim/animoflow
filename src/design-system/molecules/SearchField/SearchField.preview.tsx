import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { SearchField } from './SearchField';

function Example({ start = '' }: { start?: string }) {
  const [value, setValue] = useState(start);
  return <SearchField label="Find a program" placeholder="Find a program" value={value} onChange={setValue} />;
}

export const preview: Preview = {
  variants: {
    Empty: () => <Example />,
    'Large, with what it found': () => <SearchField label="Find a program" placeholder="Program code or name" size="lg" value="BSA" onChange={() => {}} status="18 programs. Enter opens BSA." />,
    "With text": () => <Example start="BSA" />,
  },
  hostile: () => <Example start={hostile.unbroken} />,
};
