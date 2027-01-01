import { Switch as Base } from '@base-ui/react/switch';
import { useId } from 'react';
import { cx } from '../../lib/cx';

export interface SwitchProps {
  label: string;
  /** What it does, in one sentence. */
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Switch({ label, hint, checked, onChange, disabled = false }: SwitchProps) {
  const id = useId();
  return (
    <div className={cx('flex min-w-0 flex-col', disabled && 'opacity-50')}>
      <label className={cx('flex min-h-8 min-w-0 items-center gap-3 text-sm font-medium text-ink pointer-coarse:min-h-touch', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
        <Base.Root
          checked={checked}
          onCheckedChange={(next) => onChange(next)}
          disabled={disabled}
          aria-labelledby={`${id}-label`}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="flex h-5 w-9 shrink-0 items-center rounded-full bg-field-hover p-0.5 transition-colors data-checked:bg-accent"
        >
          <Base.Thumb className="size-4 rounded-full bg-ink duration-quick ease-out motion-safe:transition-transform data-checked:translate-x-4 data-checked:bg-on-accent" />
        </Base.Root>
        <span id={`${id}-label`} className="min-w-0 wrap-anywhere">{label}</span>
      </label>
      {hint && <p id={`${id}-hint`} className="pl-12 text-sm wrap-anywhere text-muted">{hint}</p>}
    </div>
  );
}
