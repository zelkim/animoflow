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
  /** What to know before choosing it, in a few words. Shown as a warning sign. */
  caveat?: string;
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
  /** For screen readers only, where something else already says it, such as a table header. */
  hideLabel?: boolean;
}

const styles = {
  dot: {
    red: 'bg-tag-red', orange: 'bg-tag-orange', yellow: 'bg-tag-yellow', lime: 'bg-tag-lime',
    teal: 'bg-tag-teal', blue: 'bg-tag-blue', violet: 'bg-tag-violet', pink: 'bg-tag-pink',
  },
  tint: {
    red: 'bg-tag-red-soft', orange: 'bg-tag-orange-soft', yellow: 'bg-tag-yellow-soft', lime: 'bg-tag-lime-soft',
    teal: 'bg-tag-teal-soft', blue: 'bg-tag-blue-soft', violet: 'bg-tag-violet-soft', pink: 'bg-tag-pink-soft',
  },
};
const Caveat = () => <span data-caveat aria-hidden="true" className="flex shrink-0 text-warning"><Icon name="warning" size="xs" /></span>;
const never = () => () => {};

export function Select({ label, value, options, onChange, placeholder = 'Choose one', disabled = false, inline = false, hideLabel = false }: SelectProps) {
  const id = useId();
  // The page arrives as HTML first. Until its JavaScript runs, nothing would open, so it cannot be pressed.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const chosen = options.find((o) => o.value === value);
  const longest = [placeholder, ...options.map((o) => o.label)].reduce((a, b) => (b.length > a.length ? b : a));
  const fill = chosen?.color ? styles.tint[chosen.color] : chosen?.quiet ? 'bg-transparent hover:bg-field-hover' : 'bg-field hover:bg-field-hover';
  return (
    <div className={cx('relative flex min-w-0', inline ? 'flex-wrap items-center gap-2' : 'flex-col gap-1')}>
      <span id={id} data-hidden-label={hideLabel || undefined} className={hideLabel ? 'sr-only' : 'text-sm font-medium text-ink'}>{label}</span>
      <Base.Root value={value} onValueChange={(next: string | null) => next !== null && onChange(next)} disabled={disabled || !ready}>
        <Base.Trigger
          aria-labelledby={id}
          className={cx(
            'flex min-h-8 min-w-0 items-center justify-between gap-2 rounded-md border border-transparent py-0.5 pr-2 pl-3 text-left text-sm font-medium text-ink transition-colors pointer-coarse:min-h-touch',
            fill,
            !inline && 'w-full',
            disabled && 'cursor-not-allowed opacity-50',
          )}
        >
          <span data-longest={inline ? longest : undefined} className={cx('min-w-0 truncate', inline && 'fits-longest', !chosen && 'text-muted')}>{chosen?.label ?? placeholder}{chosen?.caveat && <span className="sr-only">{`, ${chosen.caveat}`}</span>}</span>
          {chosen?.caveat && <Caveat />}
          <Base.Icon className="flex shrink-0 text-muted motion-safe:transition-transform motion-safe:duration-quick motion-safe:ease-out data-popup-open:rotate-180"><Icon name="chevron-down" size="sm" /></Base.Icon>
        </Base.Trigger>
        <Base.Portal>
          <Base.Positioner sideOffset={4} collisionPadding={8} alignItemWithTrigger={false} className="z-50 outline-none">
            <Base.Popup className="popup-fit flex min-w-0 flex-col overflow-hidden rounded-lg bg-raised appear duration-quick ease-out outline-none data-ending-style:transition-none data-starting-style:opacity-0 motion-safe:data-starting-style:scale-95">
              <Base.List aria-labelledby={id} className="min-h-0 overflow-y-auto overscroll-contain p-1">
                {options.map((o) => (
                  <Base.Item key={o.value} value={o.value} label={o.label} aria-label={o.caveat && `${o.label}, ${o.caveat}`} className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 py-0.5 text-sm font-semibold text-ink outline-none data-highlighted:bg-field-hover pointer-coarse:min-h-touch">
                    {o.color && <span data-dot={o.color} aria-hidden="true" className={cx('size-2 shrink-0 rounded-full', styles.dot[o.color])} />}
                    <Base.ItemText className="min-w-0 flex-1 wrap-anywhere">{o.label}{o.caveat && <span className="sr-only">{`, ${o.caveat}`}</span>}</Base.ItemText>
                    {o.caveat && <span title={o.caveat} className="flex shrink-0"><Caveat /></span>}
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
