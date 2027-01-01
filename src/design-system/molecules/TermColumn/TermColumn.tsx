import { describeTotal, formatTotal } from '@/shared/format';
import { Heading } from '../../atoms/Heading';
import { Text } from '../../atoms/Text';
import { cx } from '../../lib/cx';

export interface TermColumnProps {
  /** Only on the first term of a year. */
  year?: number;
  term: number;
  academicYear: string | null;
  /** Academic units. */
  units: number;
  nonAcademicUnits?: number;
  count: number;
}

/** Fills its parent. The course boxes lie on top, from 96 px down. */
export function TermColumn({ year, term, academicYear, units, nonAcademicUnits = 0, count }: TermColumnProps) {
  return (
    <div className={cx('flex h-full w-full flex-col items-center gap-2 pt-4 text-center', year !== undefined && 'border-l border-line-faint')}>
      <div className="h-6">{year !== undefined && <Heading level={2} size="sm">{`Year ${year}`}</Heading>}</div>
      <div>
        <Text weight="medium">{`Term ${term}`}</Text>
        <div className="flex justify-center gap-2">
          {academicYear && <Text as="span" size="xs" tone="muted">{academicYear}</Text>}
          {nonAcademicUnits > 0 && <span className="sr-only">{describeTotal(units, nonAcademicUnits)}</span>}
          <span aria-hidden={nonAcademicUnits > 0} className="flex"><Text as="span" size="xs" tone="muted">{count ? formatTotal(units, nonAcademicUnits) : 'No courses'}</Text></span>
        </div>
      </div>
    </div>
  );
}
