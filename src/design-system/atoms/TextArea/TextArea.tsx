import type { Ref, TextareaHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';

export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'style' | 'onChange' | 'value'> {
  /** Accessible name, when no visible label points at it. Prefer Field. */
  label?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function TextArea({ label, value, onChange, invalid = false, rows = 3, ...rest }: TextAreaProps) {
  return (
    <textarea
      {...rest}
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      aria-invalid={invalid}
      className={cx(
        'field-sizing-content block max-h-canvas min-h-16 w-full min-w-0 resize-none rounded-md border bg-field px-3 py-2 text-md text-ink placeholder:text-muted md:text-sm',
        'disabled:cursor-not-allowed disabled:opacity-50',
        invalid ? 'border-danger' : 'border-line-input',
      )}
    />
  );
}
