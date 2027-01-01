import { useId } from 'react';
import { Icon } from '../../atoms/Icon';
import { cx } from '../../lib/cx';
import { useEarlyInput } from '../../lib/useEarlyInput';

export interface SelectProps {
  label: string;
  value: string | null;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Puts the label beside it, for a small choice next to something larger. */
  inline?: boolean;
}

export function Select({ label, value, options, onChange, placeholder = 'Choose one', disabled, inline = false }: SelectProps) {
  const id = useId();
  const control = useEarlyInput<HTMLSelectElement>(value ?? '', onChange);
  return (
    <div className={cx('flex min-w-0', inline ? 'flex-wrap items-center gap-2' : 'flex-col gap-1')}>
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      <span className="relative min-w-0">
        <select
          id={id}
          ref={control}
          value={value ?? ''}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="block min-h-9 pointer-coarse:min-h-touch w-full min-w-0 appearance-none truncate rounded-md border border-line-input bg-field py-1 pr-10 pl-3 text-md md:text-sm text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          {value === null && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted"><Icon name="chevron-down" size="sm" /></span>
      </span>
    </div>
  );
}
