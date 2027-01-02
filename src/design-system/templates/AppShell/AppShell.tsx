import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

export interface AppShellProps {
  header: ReactNode;
  children: ReactNode;
  sidebar?: ReactNode;
  /** What the side navigation leads to. */
  sidebarLabel?: string;
  /** Exactly as tall as the window on large screens, for a canvas. */
  fill?: boolean;
}

export function AppShell({ header, children, sidebar, sidebarLabel = 'Sections', fill = false }: AppShellProps) {
  return (
    <div data-fill={fill || undefined} className={cx('flex min-h-dvh min-w-0 flex-col max-md:pb-tabbar', fill && 'lg:h-dvh')}>
      <a href="#content" className="sr-only z-50 rounded-md bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <header className="sticky top-0 z-20 border-b border-line-faint bg-base lg:h-header">{header}</header>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        {sidebar && (
          <nav aria-label={sidebarLabel} className="min-w-0 shrink-0 border-b border-line-faint p-4 lg:border-r lg:border-b-0 lg:sticky lg:top-header lg:h-dvh lg:w-sidebar lg:overflow-y-auto">
            {sidebar}
          </nav>
        )}
        <main id="content" tabIndex={-1} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">{children}</main>
      </div>
    </div>
  );
}
