import type { InputHTMLAttributes, Ref } from 'react';
import { cx } from '../../lib/cx';
import { useEarlyInput } from '../../lib/useEarlyInput';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'style' | 'onChange' | 'value'> {
  /** Accessible name, when no visible label points at it. Prefer Field. */
  label?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  /** Leaves room for an icon at the start. */
  inset?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ label, value, onChange, invalid = false, inset = false, type = 'text', ref, ...rest }: InputProps) {
  const control = useEarlyInput(value, onChange, ref);
  return (
    <input
      {...rest}
      ref={control}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      aria-invalid={invalid}
      className={cx(
        'block min-h-9 pointer-coarse:min-h-touch w-full min-w-0 rounded-md border bg-field py-1 text-md md:text-sm text-ink placeholder:text-muted',
        'disabled:cursor-not-allowed disabled:opacity-50',
        inset ? 'pr-10 pl-10 pointer-coarse:pr-12' : 'px-3',
        invalid ? 'border-danger' : 'border-line-input',
      )}
    />
  );
}
