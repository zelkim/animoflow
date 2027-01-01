import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { TextArea } from './TextArea';

function Example({ start = '' }: { start?: string }) {
  const [value, setValue] = useState(start);
  return <TextArea label="Note" value={value} onChange={setValue} placeholder="Retake with Ana" />;
}

export const preview: Preview = {
  variants: {
    Empty: () => <Example />,
    Filled: () => <Example start="Retake with Ana" />,
    Invalid: () => <TextArea label="Invalid note" value="Too long" onChange={() => {}} invalid />,
    Disabled: () => <TextArea label="Disabled note" value="Retake" onChange={() => {}} disabled />,
  },
  hostile: () => <Example start={`${hostile.unbroken} ${hostile.longTitle}`} />,
};
