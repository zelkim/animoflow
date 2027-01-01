import { useId } from 'react';
import { Button } from '../../atoms/Button';
import { Icon } from '../../atoms/Icon';
import { Spinner } from '../../atoms/Spinner';
import type { CourseColor } from '../../lib/course-colors';
import { cx } from '../../lib/cx';
import { Popover } from '../../molecules/Popover';

const styles = {
  // Solid, so whatever is behind it never shows through.
  solid: {
    red: 'bg-tag-red', orange: 'bg-tag-orange', yellow: 'bg-tag-yellow', lime: 'bg-tag-lime',
    teal: 'bg-tag-teal', blue: 'bg-tag-blue', violet: 'bg-tag-violet', pink: 'bg-tag-pink',
  },
  pale: {
    red: 'bg-tag-red-soft', orange: 'bg-tag-orange-soft', yellow: 'bg-tag-yellow-soft', lime: 'bg-tag-lime-soft',
    teal: 'bg-tag-teal-soft', blue: 'bg-tag-blue-soft', violet: 'bg-tag-violet-soft', pink: 'bg-tag-pink-soft',
  },
  badge: 'inline-flex h-6 min-w-8 items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold',
  target: 'press inline-flex min-h-6 min-w-8 items-center justify-center rounded-full pointer-coarse:min-h-touch pointer-coarse:min-w-touch',
};

export interface BadgeOption {
  value: string;
  /** In full, such as "Passed". */
  name: string;
  /** What fits in the badge, such as "P". Left out, it shows a spinner: this is still going on. */
  short?: string;
  color: CourseColor;
}
export interface BadgePickerProps {
  label: string;
  /** For screen readers only, where something else already says it, such as a table header. */
  hideLabel?: boolean;
  value: string | null;
  options: readonly BadgeOption[];
  onChange: (value: string | null) => void;
}

export function BadgePicker({ label, hideLabel = false, value, options, onChange }: BadgePickerProps) {
  const id = useId();
  const chosen = options.find((o) => o.value === value);
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      {!hideLabel && <span id={id} aria-hidden="true" className="text-sm font-medium wrap-anywhere text-ink">{label}</span>}
      <Popover
        title={label}
        trigger={
          <button type="button" aria-label={`${label}, ${chosen?.name ?? 'none'}`} className={styles.target}>
            {chosen ? (
              <span className={cx(styles.badge, styles.solid[chosen.color], 'text-base')}>{chosen.short ?? <Spinner size="xs" />}</span>
            ) : (
              <span className={cx(styles.badge, 'bg-raised text-muted')}><Icon name="plus" size="xs" /></span>
            )}
          </button>
        }
      >
        {(close) => {
          const pick = (next: string | null) => {
            onChange(next);
            close();
          };
          return (
            <>
              <div className="flex flex-wrap gap-1 pointer-coarse:gap-0">
                {options.map((o) => {
                  const picked = o.value === value;
                  return (
                    <button key={o.value} type="button" aria-label={o.name} aria-pressed={picked} onClick={() => pick(o.value)} className={styles.target}>
                      <span className={cx(styles.badge, picked ? cx(styles.solid[o.color], 'text-base') : cx(styles.pale[o.color], 'text-ink'))}>
                        {!o.short && <Spinner size="xs" />}
                        <span className="min-w-0 wrap-anywhere">{o.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {chosen && <div className="flex"><Button size="sm" variant="ghost" icon="x" onClick={() => pick(null)}>Clear selection</Button></div>}
            </>
          );
        }}
      </Popover>
    </div>
  );
}
