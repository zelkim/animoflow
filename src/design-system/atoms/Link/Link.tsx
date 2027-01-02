import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Icon } from '../Icon';

const styles = {
  kind: {
    item: 'block rounded-md px-3 py-2 text-ink hover:bg-hover pointer-coarse:min-h-touch',
    code: 'inline-flex min-h-6 items-center text-sm text-muted decoration-accent underline-offset-4 hover:text-ink hover:underline pointer-coarse:min-h-touch',
    text: 'text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent',
    nav: 'flex items-center rounded-md px-2 py-1 text-sm pointer-coarse:min-h-touch',
  },
  current: 'bg-accent-soft font-medium text-accent',
  rest: 'text-muted hover:text-ink',
};

export interface LinkProps {
  children: ReactNode;
  href: string;
  /** `text` inside sentences, `nav` for menus, `item` for a list of things to open, `code` for a set of short codes under one name. */
  kind?: keyof typeof styles.kind;
  current?: boolean;
  external?: boolean;
  /** The full name, when the text is a short code. Shown on hover and read out. Has to contain the text. */
  label?: string;
}

export function Link({ children, href, kind = 'text', current = false, external = false, label }: LinkProps) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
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
