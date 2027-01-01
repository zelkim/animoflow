import { describeUnits, formatUnits } from '@/shared/format';
import { Icon } from '../../atoms/Icon';
import { cx } from '../../lib/cx';

const styles = {
  // One fixed size. The flowchart engine places boxes without measuring them.
  box: 'flex h-course-h w-course-w items-stretch overflow-hidden rounded-sm border text-left font-mono text-xs',
  selected: 'border-accent bg-accent-soft text-ink',
  rest: 'border-line-strong bg-raised text-ink',
};

export interface CourseBoxProps {
  code: string;
  title?: string;
  /** null when the checklist prints none. */
  units: number | null;
  nonAcademic?: boolean;
  /** A printed requirement that is not a course, such as "CGPA of 2.0". */
  note?: string;
  selected?: boolean;
  onSelect?: () => void;
}

export function CourseBox({ code, title, units, nonAcademic = false, note, selected = false, onSelect }: CourseBoxProps) {
  const details = [title, describeUnits(units, nonAcademic), note].filter(Boolean).join(', ');
  const className = cx(styles.box, selected ? styles.selected : styles.rest);
  const content = (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-1 px-2">
        <span className="min-w-0 truncate font-medium">{code}<span className="sr-only">, {details}</span></span>
        {note && <span className="shrink-0 text-warning"><Icon name="note" size="sm" /></span>}
      </span>
      <span aria-hidden="true" className="flex shrink-0 items-center border-l border-inherit px-2 text-muted">{formatUnits(units, nonAcademic)}</span>
    </>
  );
  if (!onSelect) return <div className={className} title={`${code}, ${details}`}>{content}</div>;
  return (
    <button type="button" className={cx(className, 'press hover:border-accent')} title={`${code}, ${details}`} aria-pressed={selected} onClick={onSelect}>
      {content}
    </button>
  );
}
