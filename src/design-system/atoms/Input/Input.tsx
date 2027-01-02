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
  /** `lg` for the one control a page is about. */
  scale?: 'md' | 'lg';
  ref?: Ref<HTMLInputElement>;
}

export function Input({ label, value, onChange, invalid = false, inset = false, scale = 'md', type = 'text', ref, ...rest }: InputProps) {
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
        'block w-full min-w-0 border bg-field py-1 text-md text-ink transition-colors placeholder:text-muted hover:bg-field-hover',
        scale === 'lg' ? 'min-h-12 rounded-xl' : 'min-h-9 rounded-md md:text-sm pointer-coarse:min-h-touch',
        'disabled:cursor-not-allowed disabled:opacity-50',
        inset ? 'pr-10 pl-10 pointer-coarse:pr-12' : 'px-3',
        invalid ? 'border-danger' : 'border-transparent',
      )}
    />
  );
}
