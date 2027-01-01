import { useRef } from 'react';
import { Icon } from '../../atoms/Icon';
import { IconButton } from '../../atoms/IconButton';
import { Input } from '../../atoms/Input';

export interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Shows the label above the box, to line up with other fields. */
  visibleLabel?: boolean;
  /** `lg` when searching is what the page is for. */
  size?: 'md' | 'lg';
  onEnter?: () => void;
  /** What the search found, such as "12 programs". Read out when it changes. */
  status?: string;
  /** Only read out, where the page already shows it. */
  hideStatus?: boolean;
}

export function SearchField({ label, value, onChange, placeholder, visibleLabel = false, size = 'md', onEnter, status, hideStatus = false }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const clear = () => {
    onChange('');
    input.current?.focus();
  };
  const box = (
    <div className="relative min-w-0">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted"><Icon name="search" size={size === 'lg' ? 'md' : 'sm'} /></span>
      <Input
        ref={input}
        role="searchbox"
        label={label}
        value={value}
        onChange={onChange}
        onKeyDown={(event) => {
          if (event.key === 'Escape') clear();
          if (event.key === 'Enter') onEnter?.();
        }}
        scale={size}
        placeholder={placeholder}
        autoComplete="off"
        inset
      />
      {value && <span className="absolute inset-y-0 right-1 flex pointer-coarse:right-0 items-center"><IconButton icon="x" label="Clear search" size="sm" onClick={clear} /></span>}
    </div>
  );
  if (!visibleLabel && status === undefined) return box;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {visibleLabel && <span aria-hidden="true" className="text-sm font-medium text-ink">{label}</span>}
      {box}
      {status !== undefined && <span role="status" className={hideStatus ? 'sr-only' : 'min-h-5 pt-2 text-center text-sm wrap-anywhere text-muted'}>{status}</span>}
    </div>
  );
}
