import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  size: { xs: 'grid-fill-xs', sm: 'grid-fill-sm', md: 'grid-fill-md', lg: 'grid-fill-lg' },
  gap: { none: 'gap-0', sm: 'gap-2', md: 'gap-4', lg: 'gap-6' },
};

export interface GridProps {
  children?: ReactNode;
  as?: 'div' | 'ul';
  /** The smallest width an item may have. The number of columns follows from the space. */
  size?: keyof typeof styles.size;
  gap?: keyof typeof styles.gap;
}

export function Grid({ children, as: Tag = 'div', size = 'md', gap = 'md' }: GridProps) {
  return <Tag className={cx('grid min-w-0', styles.size[size], styles.gap[gap])}>{children}</Tag>;
}
