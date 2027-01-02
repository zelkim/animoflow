import type { ReactNode } from 'react';
import { Button } from '../../atoms/Button';
import { cx } from '../../lib/cx';
import { useLoaderGate } from '../../lib/useLoaderGate';
import { ErrorState, type Failure } from '../../molecules/ErrorState';
import { Notice } from '../../molecules/Notice';

export interface DataRegionProps<T> {
  /** Names the region, such as "Programs". */
  label: string;
  /** null until the first answer arrives. Never start with an empty list: that means "there are none". */
  data: T | null;
  /** The last request failed. Keep `data` as it was. */
  error?: Failure | null;
  refreshing?: boolean;
  onRetry: () => unknown;
  /** The same size as the real content. */
  skeleton: ReactNode;
  empty: ReactNode;
  /** When the answer counts as empty. Lists are handled already. */
  isEmpty?: (data: T) => boolean;
  /** Takes all the height there is, for a canvas. */
  fill?: boolean;
  children: (data: T) => ReactNode;
}

const emptyList = (data: unknown) => Array.isArray(data) && data.length === 0;

export function DataRegion<T>({ label, data, error, refreshing = false, onRetry, skeleton, empty, isEmpty = emptyList, fill = false, children }: DataRegionProps<T>) {
  const loading = data === null && !error;
  const showSkeleton = useLoaderGate(loading);

  const content = () => {
    if (showSkeleton) return skeleton;
    if (data === null) return error ? <ErrorState {...error} onRetry={onRetry} /> : null;
    return (
      <>
        {error && (
          <Notice tone="danger" title={error.what} action={<Button size="sm" icon="retry" onClick={onRetry}>Try again</Button>}>
            Showing what loaded earlier.
          </Notice>
        )}
        <div className={cx('min-w-0 transition-opacity duration-standard', fill && 'min-h-0 flex-1', refreshing && 'opacity-85')}>{isEmpty(data) ? empty : children(data)}</div>
      </>
    );
  };
  return (
    <section aria-label={label} aria-busy={loading || refreshing} className={cx('flex min-w-0 flex-col gap-3', fill && 'h-full')}>
      {content()}
    </section>
  );
}
