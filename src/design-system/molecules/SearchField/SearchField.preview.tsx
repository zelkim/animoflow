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
    "With text": () => <Example start="BSA" />,
  },
  hostile: () => <Example start={hostile.unbroken} />,
};
