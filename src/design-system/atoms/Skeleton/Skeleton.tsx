import { cx } from '../../lib/cx';

const styles = {
  shape: { text: 'h-4 w-full', heading: 'h-6 w-course-w', course: 'h-course-h w-course-w', row: 'h-10 w-full' },
};

export interface SkeletonProps {
  /** Must match the size of the content it stands in for, so nothing moves when it arrives. */
  shape: keyof typeof styles.shape;
  count?: number;
}

export function Skeleton({ shape, count = 1 }: SkeletonProps) {
  return (
    <div aria-hidden="true" className="flex min-w-0 flex-wrap gap-2">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} data-skeleton={shape} className={cx('block max-w-full animate-breathe rounded-sm bg-control', styles.shape[shape])} />
      ))}
    </div>
  );
}
