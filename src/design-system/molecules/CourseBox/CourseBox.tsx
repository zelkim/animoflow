import { Fragment, type FocusEvent } from 'react';
import { describeUnits, formatUnits } from '@/shared/format';
import { Icon } from '../../atoms/Icon';
import type { CourseColor } from '../../lib/course-colors';
import { cx } from '../../lib/cx';

const styles = {
  // One fixed size. The flowchart engine places boxes without measuring them.
  box: 'flex shrink-0 h-course-h w-course-w items-stretch overflow-hidden rounded-md border text-left text-sm',
  selected: 'border-accent bg-accent-soft text-ink',
  // Quieter by color, not by fading, so it can still be read.
  dimmed: 'border-line-faint bg-base text-muted',
  color: {
    red: 'border-tag-red bg-tag-red-soft text-ink', orange: 'border-tag-orange bg-tag-orange-soft text-ink',
    yellow: 'border-tag-yellow bg-tag-yellow-soft text-ink', lime: 'border-tag-lime bg-tag-lime-soft text-ink',
    teal: 'border-tag-teal bg-tag-teal-soft text-ink', blue: 'border-tag-blue bg-tag-blue-soft text-ink',
    violet: 'border-tag-violet bg-tag-violet-soft text-ink', pink: 'border-tag-pink bg-tag-pink-soft text-ink',
  },
  rest: 'border-line bg-panel text-ink',
};

// A few codes are long, such as NSTPCW2/LT2/RO2. They take two small lines instead of being cut.
const LONG_CODE = 10;

const breakAfterSlash = (code: string) => code.split(/(?<=\/)/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);

export interface CourseBoxProps {
  code: string;
  title?: string;
  /** null when the checklist prints none. Left out when nobody knows them yet: then the box has no units part. */
  units?: number | null | undefined;
  /** Leads to a page, outside a flowchart. */
  href?: string;
  nonAcademic?: boolean;
  /** A printed requirement that is not a course, such as "CGPA of 2.0". */
  note?: string;
  /** A student's own color and note. */
  color?: CourseColor | null;
  comment?: string;
  selected?: boolean;
  /** Not part of the chain being followed. */
  dimmed?: boolean;
  onSelect?: () => void;
  onFocus?: (event: FocusEvent<HTMLButtonElement>) => void;
}

export function CourseBox({ code, title, units, nonAcademic = false, note, href, color = null, comment, selected = false, dimmed = false, onSelect, onFocus }: CourseBoxProps) {
  const spoken = [code, title, units !== undefined && describeUnits(units, nonAcademic), note, color, comment && `note: ${comment}`].filter(Boolean).join(', ');
  const className = cx(styles.box, color && !(dimmed && !selected) ? cx(styles.color[color], selected && 'outline-2 outline-offset-2 outline-accent') : selected ? styles.selected : dimmed ? styles.dimmed : styles.rest);
  const content = (
    <>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-1 px-2">
        <span className={cx('min-w-0 font-semibold', code.length > LONG_CODE ? 'line-clamp-2 text-xs text-balance wrap-anywhere' : 'truncate')}>{breakAfterSlash(code)}</span>
        {note && <span className="shrink-0 text-warning"><Icon name="note" size="xs" /></span>}
        {comment && <span className="shrink-0"><Icon name="comment" size="xs" /></span>}
      </span>
      {units !== undefined && <span aria-hidden="true" className={cx('flex shrink-0 items-center border-l px-2 text-xs', color && !(dimmed && !selected) ? 'border-inherit text-ink' : selected ? 'border-accent/40 text-accent' : 'border-line text-muted')}>{formatUnits(units, nonAcademic)}</span>}
    </>
  );
  if (href) return <a href={href} className={cx(className, 'press hover:border-accent/60')} title={spoken}>{content}</a>;
  if (!onSelect) return <div className={className} title={spoken}>{content}</div>;
  return (
    <button type="button" className={cx(className, 'press hover:border-accent/60')} title={spoken} aria-pressed={selected} onClick={onSelect} onFocus={onFocus}>
      {content}
    </button>
  );
}
