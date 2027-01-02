import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Input } from './Input';

function Example({ start = '' }: { start?: string }) {
  const [value, setValue] = useState(start);
  return <Input label="Course code" value={value} onChange={setValue} placeholder="CCPROG1" />;
}

export const preview: Preview = {
  variants: {
    Empty: () => <Example />,
    Filled: () => <Example start="CCPROG1" />,
    Invalid: () => <Input label="Invalid code" value="CC" onChange={() => {}} invalid />,
    Disabled: () => <Input label="Disabled code" value="CCPROG1" onChange={() => {}} disabled />,
  },
  hostile: () => <Example start={hostile.unbroken} />,
};
