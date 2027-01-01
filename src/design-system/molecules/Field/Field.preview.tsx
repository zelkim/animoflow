import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Field } from './Field';

function Example({ start = '', ...rest }: { start?: string; hint?: string; serverError?: string }) {
  const [value, setValue] = useState(start);
  return <Field label="Course code" value={value} onChange={setValue} validate={(v) => (v.length === 7 ? null : 'Use 7 characters, like CCPROG1')} {...rest} />;
}

export const preview: Preview = {
  variants: {
    'Several lines': () => <Field label="Your note" value="Retake with Ana" onChange={() => {}} multiline maxLength={280} />,
    "Try it": () => <Example />,
    Hint: () => <Example hint="As printed on the checklist" />,
    Refused: () => <Example start="CCPROG1" serverError="CCPROG1 is already in this term" />,
    Disabled: () => <Field label="Course code" value="CCPROG1" onChange={() => {}} disabled />,
  },
  hostile: () => <Example start={hostile.unbroken} serverError={hostile.unbroken} />,
};
