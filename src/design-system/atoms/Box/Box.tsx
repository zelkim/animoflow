import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  padding: { none: '', sm: 'p-2', item: 'px-3', md: 'p-4', lg: 'p-6', page: 'px-4 py-8 sm:px-6 lg:py-16' },
  surface: { none: '', outline: 'rounded-xl border border-line', object: 'rounded-xl border border-line bg-panel', canvas: 'canvas-dots bg-base' },
  width: { auto: '', reading: 'mx-auto w-full max-w-reading', column: 'mx-auto w-full max-w-measure' },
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
  /** Centers its text. Only for a short opening, never for a list or a paragraph. */
  centered?: boolean;
  /** Stays at the top of a popover while the rest scrolls. */
  pinned?: boolean;
  id?: string;
}

export function Box({ children, as: Tag = 'div', padding = 'none', surface = 'none', width = 'auto', scroll = false, centered = false, pinned = false, label, id }: BoxProps) {
  return (
    <Tag
      id={id}
      aria-label={label}
      {...(scroll ? { role: 'region', tabIndex: 0 } : {})}
      className={cx('min-w-0', styles.padding[padding], styles.surface[surface], styles.width[width], scroll && 'overflow-x-auto', centered && 'text-center', pinned && 'sticky top-0 z-10 bg-raised py-2')}
    >
      {children}
    </Tag>
  );
}
