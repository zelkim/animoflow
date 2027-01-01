import type { ReactNode } from 'react';

export interface AppShellProps {
  header: ReactNode;
  children: ReactNode;
  sidebar?: ReactNode;
  /** What the side navigation leads to. */
  sidebarLabel?: string;
}

export function AppShell({ header, children, sidebar, sidebarLabel = 'Sections' }: AppShellProps) {
  return (
    <div className="flex min-h-dvh min-w-0 flex-col">
      <a href="#content" className="sr-only z-50 rounded-md bg-accent-fill px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <header className="sticky top-0 z-20 border-b border-line bg-base">{header}</header>
      <div className="flex min-w-0 flex-1 flex-col lg:flex-row">
        {sidebar && (
          <nav aria-label={sidebarLabel} className="min-w-0 shrink-0 border-b border-line p-4 lg:sticky lg:top-12 lg:h-dvh lg:w-sidebar lg:overflow-y-auto lg:border-r lg:border-b-0">
            {sidebar}
          </nav>
        )}
        <main id="content" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">{children}</main>
      </div>
    </div>
  );
}
