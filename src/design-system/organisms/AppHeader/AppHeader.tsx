import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../atoms/Icon';
import { Logo } from '../../atoms/Logo';
import { cx } from '../../lib/cx';

const styles = {
  // A bar at the bottom of a phone, where a thumb reaches. Beside the name from tablets up.
  nav: 'flex min-w-0 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:h-tabbar max-md:border-t max-md:border-line-faint max-md:bg-base max-md:px-1 md:flex-1 md:flex-wrap md:gap-1',
  link: 'flex min-w-0 items-center rounded-md transition-colors max-md:flex-auto max-md:flex-col max-md:justify-center max-md:gap-0.5 max-md:px-1 max-md:text-xs md:px-2 md:py-1 md:text-sm pointer-coarse:min-h-touch',
  current: 'font-medium text-accent md:bg-accent-soft',
  rest: 'text-muted hover:text-ink',
};

export interface AppHeaderProps {
  /** At most four: more do not fit on a phone. `icon` is shown there, above the label. */
  links: readonly { label: string; href: string; icon?: IconName }[];
  /** The path of the page being shown. */
  current: string;
  /** Buttons at the end, such as the theme switch. */
  actions?: ReactNode;
}

export function AppHeader({ links, current, actions }: AppHeaderProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 lg:h-header">
      <a href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink"><Logo />animoflow</a>
      <nav aria-label="Main" className={styles.nav}>
        {links.map(({ label, href, icon }) => (
          <a key={href} href={href} aria-current={href === current ? 'page' : undefined} className={cx(styles.link, href === current ? styles.current : styles.rest)}>
            {icon && <span className="flex md:hidden"><Icon name={icon} size="md" /></span>}
            <span className="min-w-0 max-w-full max-md:truncate md:wrap-anywhere">{label}</span>
          </a>
        ))}
      </nav>
      {actions && <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
}
