import { useId, type ReactNode } from 'react';
import { formatUnits } from '@/shared/format';
import { Icon } from '../../atoms/Icon';
import type { CourseColor } from '../../lib/course-colors';
import { cx } from '../../lib/cx';

const styles = {
  tint: {
    red: 'bg-tag-red-soft', orange: 'bg-tag-orange-soft', yellow: 'bg-tag-yellow-soft', lime: 'bg-tag-lime-soft',
    teal: 'bg-tag-teal-soft', blue: 'bg-tag-blue-soft', violet: 'bg-tag-violet-soft', pink: 'bg-tag-pink-soft',
  },
  head: 'bg-field px-2 py-1 text-left font-medium text-muted first:rounded-l-md last:rounded-r-md',
};

export interface CourseTableRow {
  id: string;
  code: string;
  title: string;
  units: number | null;
  nonAcademic?: boolean;
  /** Such as "h: CCPROG1". */
  requisites?: string;
  color?: CourseColor | null;
  /** A student's own note. */
  comment?: string;
}
export interface CourseTableProps {
  /** Such as "Term 1". */
  title: string;
  rows: CourseTableRow[];
  /** The units of all rows, such as 17(3). Left out where a total says nothing. */
  total?: string;
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** One more column, such as grades. */
  extra?: { title: string; cell: (id: string) => ReactNode; total?: string };
}

export function CourseTable({ title, rows, total, selected = null, onSelect, extra }: CourseTableProps) {
  const id = useId();
  return (
    <div className="min-w-0">
      <h3 id={id} className="pb-2 text-md font-semibold tracking-tight wrap-anywhere text-ink">{title}</h3>
      <table aria-labelledby={id} className="w-full table-fixed border-separate border-spacing-0 text-sm">
        <thead className="text-xs">
          <tr>
            <th scope="col" className={cx(styles.head, extra ? 'w-course-code-tight md:w-course-code' : 'w-course-code')}>Code</th>
            <th scope="col" className={styles.head}>Course</th>
            <th scope="col" className={cx(styles.head, 'text-right', extra ? 'w-course-units-tight md:w-course-units' : 'w-course-units')}>Units</th>
            {extra && <th scope="col" className={cx(styles.head, 'w-course-extra-tight md:w-course-extra')}>{extra.title}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const picked = r.id === selected;
            // Muted text is too faint on a color.
            const quiet = r.color || picked ? 'text-ink' : 'text-muted';
            const line = cx('border-b border-line-faint py-1 align-top', r.color && styles.tint[r.color]);
            const cell = cx(line, 'px-2');
            return (
              <tr key={r.id} className={cx('transition-colors', picked ? 'bg-accent-soft' : onSelect && 'hover:bg-hover')}>
                <th scope="row" className={cx(cell, 'text-left font-semibold wrap-anywhere text-ink')}>
                  {onSelect ? (
                    <button type="button" aria-pressed={picked} onClick={() => onSelect(r.id)} className={cx('-my-0.5 inline-flex min-h-6 items-start py-0.5 text-left wrap-anywhere underline-offset-4 hover:underline pointer-coarse:min-h-touch', picked && 'text-accent')}>{r.code}</button>
                  ) : r.code}
                </th>
                <td className={cx(cell, 'min-w-0 wrap-anywhere text-ink')}>
                  {r.title || <span className={quiet}>No title</span>}
                  {r.requisites && <span className={cx('block text-xs', quiet)}>{r.requisites}</span>}
                  {r.color && <span className="sr-only">{`, ${r.color}`}</span>}
                  {r.comment && <span className="flex items-start gap-1 text-xs"><span className="flex h-lh items-center"><Icon name="comment" size="xs" /></span>{r.comment}</span>}
                </td>
                <td className={cx(cell, 'text-right', r.units === null ? cx('text-xs', quiet) : 'text-ink')}>{formatUnits(r.units, r.nonAcademic)}</td>
                {extra && <td className={cx(line, 'pl-2 wrap-anywhere text-ink')}>{extra.cell(r.id)}</td>}
              </tr>
            );
          })}
        </tbody>
        {total !== undefined && (
          <tfoot className="font-semibold text-ink">
            <tr>
              <th scope="row" colSpan={2} className="px-2 py-2 text-left">Total</th>
              <td className="px-2 py-2 text-right wrap-anywhere">{total}</td>
              {extra && <td className="py-2 pl-2">{extra.total}</td>}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
