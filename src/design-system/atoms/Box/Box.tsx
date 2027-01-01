import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  padding: { none: '', sm: 'p-2', md: 'p-4', lg: 'p-6' },
  surface: { none: '', base: 'rounded-md bg-base', panel: 'rounded-md bg-panel', raised: 'rounded-md bg-raised', canvas: 'canvas-dots rounded-md bg-base' },
  width: { auto: '', reading: 'mx-auto w-full max-w-reading' },
};

export interface BoxProps {
  children?: ReactNode;
  as?: 'div' | 'section' | 'aside' | 'nav' | 'li' | 'span';
  padding?: keyof typeof styles.padding;
  surface?: keyof typeof styles.surface;
  width?: keyof typeof styles.width;
  /** Scrolls sideways when its content is wider. Needs a label, because it takes keyboard focus. */
  scroll?: boolean;
  label?: string;
  id?: string;
}

export function Box({ children, as: Tag = 'div', padding = 'none', surface = 'none', width = 'auto', scroll = false, label, id }: BoxProps) {
  return (
    <Tag
      id={id}
      aria-label={label}
      {...(scroll ? { role: 'region', tabIndex: 0 } : {})}
      className={cx('min-w-0', styles.padding[padding], styles.surface[surface], styles.width[width], scroll && 'overflow-x-auto')}
    >
      {children}
    </Tag>
  );
}
