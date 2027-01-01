import { useId, useState } from 'react';
import { Icon } from '../../atoms/Icon';
import { Input } from '../../atoms/Input';
import { Text } from '../../atoms/Text';

export interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Returns what is wrong and how to fix it, or null. */
  validate?: (value: string) => string | null;
  /** Why the last save was refused. */
  serverError?: string | null;
  hint?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function Field({ label, value, onChange, validate, serverError, hint, placeholder, disabled }: FieldProps) {
  const id = useId();
  const [typed, setTyped] = useState(false);
  const [left, setLeft] = useState(false);
  // Only judge what someone has finished typing. After that, follow every keystroke so a fix clears it.
  const error = (left ? validate?.(value) : null) ?? serverError ?? null;
  const message = error ?? hint;

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      <Input
        id={id}
        value={value}
        onChange={(next) => {
          setTyped(true);
          onChange(next);
        }}
        onBlur={() => typed && setLeft(true)}
        invalid={error !== null}
        aria-describedby={message ? `${id}-message` : undefined}
        placeholder={placeholder}
        disabled={disabled}
      />
      {message && (
        <span id={`${id}-message`} className="flex min-w-0 items-start gap-1 text-sm">
          {error && <span className="flex h-lh items-center text-danger"><Icon name="alert" size="sm" /></span>}
          <Text as="span" size="sm" tone={error ? 'danger' : 'muted'}>{message}</Text>
        </span>
      )}
    </div>
  );
}
