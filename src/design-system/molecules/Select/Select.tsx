import { Select as Base } from '@base-ui/react/select';
import { useId, useSyncExternalStore } from 'react';
import { Icon } from '../../atoms/Icon';
import type { CourseColor } from '../../lib/course-colors';
import { cx } from '../../lib/cx';

export interface SelectOption {
  value: string;
  label: string;
  /** A dot in the list, and the tint of the box once chosen. */
  color?: CourseColor;
  /** Stands for no choice, such as "Any": the box has no fill while it is chosen. */
  quiet?: boolean;
}
export interface SelectProps {
  label: string;
  value: string | null;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Puts the label beside it, for a small choice next to something larger. */
  inline?: boolean;
}

const never = () => () => {};

export function Select({ label, value, options, onChange, placeholder = 'Choose one', disabled = false, inline = false }: SelectProps) {
  const id = useId();
  // The page arrives as HTML first. Until its JavaScript runs, nothing would open, so it cannot be pressed.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const chosen = options.find((o) => o.value === value);
  return (
    <div className={cx('flex min-w-0', inline ? 'flex-wrap items-center gap-2' : 'flex-col gap-1')}>
      <span id={id} className="text-sm font-medium text-ink">{label}</span>
      <Base.Root value={value} onValueChange={(next: string | null) => next !== null && onChange(next)} disabled={disabled || !ready}>
        <Base.Trigger
          aria-labelledby={id}
          className={cx(
            'flex min-h-9 min-w-0 items-center justify-between gap-2 rounded-md border border-transparent bg-field py-1 pr-2 pl-3 text-left text-md text-ink transition-colors hover:bg-field-hover md:text-sm pointer-coarse:min-h-touch',
            !inline && 'w-full',
            disabled && 'cursor-not-allowed opacity-50',
          )}
        >
          <span className={cx('min-w-0 truncate', !chosen && 'text-muted')}>{chosen?.label ?? placeholder}</span>
          <Base.Icon className="flex shrink-0 text-muted motion-safe:transition-transform motion-safe:duration-quick motion-safe:ease-out data-popup-open:rotate-180"><Icon name="chevron-down" size="sm" /></Base.Icon>
        </Base.Trigger>
        <Base.Portal>
          <Base.Positioner sideOffset={4} collisionPadding={8} alignItemWithTrigger={false} className="z-50 outline-none">
            <Base.Popup className="popup-fit flex min-w-0 flex-col overflow-hidden rounded-lg bg-raised appear duration-quick ease-out outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-starting-style:scale-95">
              <Base.List aria-labelledby={id} className="min-h-0 overflow-y-auto overscroll-contain p-1">
                {options.map((o) => (
                  <Base.Item key={o.value} value={o.value} label={o.label} className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-md text-ink outline-none data-highlighted:bg-field-hover md:text-sm pointer-coarse:min-h-touch">
                    <Base.ItemText className="min-w-0 flex-1 wrap-anywhere">{o.label}</Base.ItemText>
                    <Base.ItemIndicator className="flex shrink-0 text-accent"><Icon name="check" size="sm" /></Base.ItemIndicator>
                  </Base.Item>
                ))}
              </Base.List>
            </Base.Popup>
          </Base.Positioner>
        </Base.Portal>
      </Base.Root>
    </div>
  );
}
