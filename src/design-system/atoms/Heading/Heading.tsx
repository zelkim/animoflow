import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  size: { sm: 'text-md', md: 'text-lg', lg: 'text-xl', xl: 'text-2xl' },
  weight: { light: 'font-light', normal: 'font-normal', semibold: 'font-semibold', bold: 'font-bold', extrabold: 'font-extrabold' },
};
const WEIGHT_OF_LEVEL = { 1: 'bold', 2: 'semibold', 3: 'semibold', 4: 'semibold' } as const;
const SIZE_OF_LEVEL = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm' } as const;

export interface HeadingProps {
  children?: ReactNode;
  /** Its place in the page outline. Never pick a level for its size. */
  level: 1 | 2 | 3 | 4;
  size?: keyof typeof styles.size;
  /** Follows the level unless set. `light` is for `xl` only: thin strokes fade on black when small. */
  weight?: keyof typeof styles.weight;
  id?: string;
}

export function Heading({ children, level, size = SIZE_OF_LEVEL[level], weight = WEIGHT_OF_LEVEL[level], id }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag id={id} className={cx('min-w-0 tracking-tight wrap-anywhere text-ink', styles.size[size], styles.weight[weight])}>
      {children}
    </Tag>
  );
}
