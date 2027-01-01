import { useState } from 'react';
import { Field, type FieldProps } from '@/design-system';

/** A field that hands over its text when it is finished, and follows along when the value changes elsewhere, as with undo. */
export function CommitField({ value, ...rest }: Omit<FieldProps, 'onChange' | 'onCommit'> & { onCommit: (value: string) => void }) {
  const [text, setText] = useState(value);
  const [known, setKnown] = useState(value);
  if (value !== known) {
    setKnown(value);
    setText(value);
  }
  return <Field {...rest} value={text} onChange={setText} />;
}
