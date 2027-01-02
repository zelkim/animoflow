import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-10' },
  direction: { column: 'flex-col', row: 'flex-row' },
  align: { stretch: 'items-stretch', start: 'items-start', center: 'items-center', baseline: 'items-baseline' },
  justify: { start: 'justify-start', center: 'justify-center', between: 'justify-between', end: 'justify-end' },
};

export interface StackProps {
  children?: ReactNode;
  as?: 'div' | 'ul' | 'ol' | 'li' | 'span';
  direction?: keyof typeof styles.direction;
  gap?: keyof typeof styles.gap;
  align?: keyof typeof styles.align;
  justify?: keyof typeof styles.justify;
  wrap?: boolean;
  /** A row whose items stand below each other on phones, for when one of them is a long text. */
  stacked?: 'phone';
  /** Names a list for screen readers. */
  label?: string;
}

export function Stack({ children, as: Tag = 'div', direction = 'column', gap = 'md', align = 'stretch', justify = 'start', wrap = false, stacked, label }: StackProps) {
  return (
    <Tag aria-label={label} className={cx('flex min-w-0', styles.direction[direction], styles.gap[gap], styles.align[align], styles.justify[justify], wrap && 'flex-wrap', stacked && 'max-md:flex-col max-md:items-start max-md:gap-1')}>
      {children}
    </Tag>
  );
}
