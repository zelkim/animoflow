import type { ReactNode } from 'react';
import { Logo } from '../../atoms/Logo';
import { Link } from '../../atoms/Link';

export interface AppHeaderProps {
  links: readonly { label: string; href: string }[];
  /** The path of the page being shown. */
  current: string;
  /** Buttons at the end, such as the theme switch. */
  actions?: ReactNode;
}

export function AppHeader({ links, current, actions }: AppHeaderProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 lg:h-header">
      <a href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink"><Logo />animoflow</a>
      <nav aria-label="Main" className="flex min-w-0 flex-1 flex-wrap gap-1">
        {links.map((l) => <Link key={l.href} href={l.href} kind="nav" current={l.href === current}>{l.label}</Link>)}
      </nav>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}
