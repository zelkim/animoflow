import { useId, type ReactNode } from 'react';
import { Heading } from '../../atoms/Heading';
import { Icon, type IconName } from '../../atoms/Icon';
import { cx } from '../../lib/cx';

export interface PanelProps {
  title: string;
  children: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
  /** Off when the content draws to the edges, such as a canvas. */
  padded?: boolean;
  /** For links to this panel. */
  anchor?: string;
}

export function Panel({ title, children, icon, actions, padded = true, anchor }: PanelProps) {
  const id = useId();
  return (
    <section id={anchor} aria-labelledby={id} className="min-w-0 scroll-mt-16 rounded-lg border border-line bg-panel">
      <div className="flex min-w-0 items-center gap-2 rounded-t-lg border-b border-line bg-raised px-4 py-3">
        {icon && <span className="text-muted"><Icon name={icon} /></span>}
        <div className="min-w-0 flex-1"><Heading level={2} size="sm" id={id}>{title}</Heading></div>
        {actions}
      </div>
      <div className={cx('min-w-0', padded && 'p-4')}>{children}</div>
    </section>
  );
}
