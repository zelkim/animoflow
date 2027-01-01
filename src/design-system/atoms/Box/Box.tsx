import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  padding: { none: '', sm: 'p-2', md: 'p-4', lg: 'p-6' },
  surface: { none: '', base: 'bg-base', panel: 'bg-panel', raised: 'bg-raised', canvas: 'canvas-dots bg-panel' },
  width: { auto: '', reading: 'mx-auto w-full max-w-reading' },
};

export interface BoxProps {
  children?: ReactNode;
  as?: 'div' | 'section' | 'aside' | 'nav' | 'li' | 'span';
  padding?: keyof typeof styles.padding;
  surface?: keyof typeof styles.surface;
  width?: keyof typeof styles.width;
  border?: boolean;
  /** Scrolls sideways when its content is wider. Needs a label, because it takes keyboard focus. */
  scroll?: boolean;
  label?: string;
  id?: string;
}

export function Box({ children, as: Tag = 'div', padding = 'none', surface = 'none', width = 'auto', border = false, scroll = false, label, id }: BoxProps) {
  return (
    <Tag
      id={id}
      aria-label={label}
      {...(scroll ? { role: 'region', tabIndex: 0 } : {})}
      className={cx('min-w-0', styles.padding[padding], styles.surface[surface], styles.width[width], border && 'rounded-md border border-line', scroll && 'overflow-x-auto')}
    >
      {children}
    </Tag>
  );
}
