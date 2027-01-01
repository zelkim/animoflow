import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  size: { sm: 'text-md font-semibold', md: 'text-lg font-semibold', lg: 'text-xl font-semibold', xl: 'text-2xl font-bold' },
};
const SIZE_OF_LEVEL = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm' } as const;

export interface HeadingProps {
  children?: ReactNode;
  /** Its place in the page outline. Never pick a level for its size. */
  level: 1 | 2 | 3 | 4;
  size?: keyof typeof styles.size;
  id?: string;
}

export function Heading({ children, level, size = SIZE_OF_LEVEL[level], id }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={cx('min-w-0 tracking-tight wrap-anywhere text-ink', styles.size[size])}>
      {children}
    </Tag>
  );
}
