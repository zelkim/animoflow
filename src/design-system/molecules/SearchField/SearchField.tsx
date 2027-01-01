import { useRef } from 'react';
import { Icon } from '../../atoms/Icon';
import { IconButton } from '../../atoms/IconButton';
import { Input } from '../../atoms/Input';

export interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchField({ label, value, onChange, placeholder }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const clear = () => {
    onChange('');
    input.current?.focus();
  };
  return (
    <div className="relative min-w-0">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted"><Icon name="search" size="sm" /></span>
      <Input
        ref={input}
        role="searchbox"
        label={label}
        value={value}
        onChange={onChange}
        onKeyDown={(event) => event.key === 'Escape' && clear()}
        placeholder={placeholder}
        autoComplete="off"
        inset
      />
      {value && <span className="absolute inset-y-0 right-1 flex pointer-coarse:right-0 items-center"><IconButton icon="x" label="Clear search" size="sm" onClick={clear} /></span>}
    </div>
  );
}
