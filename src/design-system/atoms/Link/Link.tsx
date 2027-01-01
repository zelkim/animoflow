import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Icon } from '../Icon';

const styles = {
  kind: {
    text: 'text-accent underline decoration-control-strong underline-offset-4 hover:decoration-accent',
    nav: 'flex items-center rounded-sm px-2 py-1 text-sm font-medium pointer-coarse:min-h-touch',
  },
  current: 'bg-accent-soft text-accent',
  rest: 'text-muted hover:bg-hover hover:text-ink',
};

export interface LinkProps {
  children: ReactNode;
  href: string;
  /** `nav` for menus, `text` inside sentences. */
  kind?: keyof typeof styles.kind;
  current?: boolean;
  external?: boolean;
}

export function Link({ children, href, kind = 'text', current = false, external = false }: LinkProps) {
  return (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={cx('min-w-0 wrap-anywhere transition-colors', styles.kind[kind], kind === 'nav' && (current ? styles.current : styles.rest))}
    >
      {children}
      {external && (
        <>
          <span className="ml-0.5 inline-block align-middle"><Icon name="external" size="xs" /></span>
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  );
}
