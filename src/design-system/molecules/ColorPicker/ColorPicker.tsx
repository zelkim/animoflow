import { useId } from 'react';
import { Icon } from '../../atoms/Icon';
import { COURSE_COLORS, type CourseColor } from '../../lib/course-colors';
import { cx } from '../../lib/cx';

const styles = {
  swatch: {
    red: 'bg-tag-red', orange: 'bg-tag-orange', yellow: 'bg-tag-yellow', lime: 'bg-tag-lime',
    teal: 'bg-tag-teal', blue: 'bg-tag-blue', violet: 'bg-tag-violet', pink: 'bg-tag-pink',
  },
};

export interface ColorPickerProps {
  label: string;
  /** null for no color. */
  value: CourseColor | null;
  onChange: (color: CourseColor | null) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span id={id} className="text-sm font-medium text-ink">{label}</span>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-1 pointer-coarse:gap-0">
        {[null, ...COURSE_COLORS].map((color) => {
          const name = color ?? 'none';
          const chosen = color === value;
          return (
            <label key={name} title={name} className="relative flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-hover has-focus-visible:outline-2 has-focus-visible:outline-accent pointer-coarse:size-touch">
              <input type="radio" name={id} checked={chosen} onChange={() => onChange(color)} aria-label={name[0]?.toUpperCase() + name.slice(1)} className="absolute inset-0 cursor-pointer appearance-none rounded-md focus-visible:outline-none" />
              <span aria-hidden="true" className={cx('pointer-events-none flex size-5 items-center justify-center rounded-full', color ? cx(styles.swatch[color], 'text-base') : 'border border-line-input text-muted')}>
                {chosen ? <Icon name="check" size="xs" /> : !color && <Icon name="x" size="xs" />}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
