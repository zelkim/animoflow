import { useState, type ReactNode } from 'react';
import { Icon, type IconName } from '../../atoms/Icon';
import { cx } from '../../lib/cx';

export interface DisclosureProps {
  title: string;
  /** What is inside, in two or three words, such as "11 programs". */
  detail?: string;
  icon?: IconName;
  children: ReactNode;
}

export function Disclosure({ title, detail, icon, children }: DisclosureProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-w-0 border-t border-line-faint">
      <h2 className="min-w-0">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-12 w-full min-w-0 items-center gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-hover">
          {icon && <Icon name={icon} size="md" tone="muted" />}
          <span className="min-w-0 flex-1 text-md font-semibold wrap-anywhere text-ink">{title}</span>
          {detail && <span className="min-w-0 text-sm wrap-anywhere text-muted">{` ${detail}`}</span>}
          <span className={cx('flex shrink-0 text-muted motion-safe:transition-transform motion-safe:duration-quick motion-safe:ease-out', open && 'rotate-180')}><Icon name="chevron-down" size="sm" /></span>
        </button>
      </h2>
      {open && <div className="min-w-0 px-3 pt-2 pb-6">{children}</div>}
    </div>
  );
}
