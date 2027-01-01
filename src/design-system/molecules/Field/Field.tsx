import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../../atoms/Icon';
import { Input } from '../../atoms/Input';
import { TextArea } from '../../atoms/TextArea';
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
  /** Can be selected and copied, not changed. */
  readOnly?: boolean;
  /** Called with the finished text, on Enter or when leaving the field, unless it is wrong. For changes that should not follow every keystroke. */
  onCommit?: (value: string) => void;
  /** For a few lines of text. */
  multiline?: boolean;
  /** Stops at this length and shows how much is used. */
  maxLength?: number;
}

export function Field({ label, value, onChange, onCommit, validate, serverError, hint, placeholder, disabled, readOnly, multiline = false, maxLength }: FieldProps) {
  const id = useId();
  const [typed, setTyped] = useState(false);
  const [left, setLeft] = useState(false);
  // Only judge what someone has finished typing. After that, follow every keystroke so a fix clears it.
  const error = (left ? validate?.(value) : null) ?? serverError ?? null;
  const message = error ?? hint ?? (maxLength ? `${value.length} of ${maxLength} characters` : undefined);
  const Box = multiline ? TextArea : Input;
  const changed = useRef(false);
  const commit = () => {
    if (!onCommit || !changed.current || validate?.(value)) return;
    changed.current = false;
    onCommit(value);
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      <Box
        id={id}
        value={value}
        onChange={(next) => {
          setTyped(true);
          changed.current = true;
          onChange(next);
        }}
        onBlur={() => {
          if (typed) setLeft(true);
          commit();
        }}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== 'Enter' || multiline) return;
          setLeft(true);
          commit();
        }}
        invalid={error !== null}
        aria-describedby={message ? `${id}-message` : undefined}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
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
