import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Icon, type IconName } from '../Icon';

const styles = {
  tone: {
    neutral: 'bg-control text-ink',
    accent: 'bg-accent-soft text-accent',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
  },
};
const ICON: Partial<Record<keyof typeof styles.tone, IconName>> = { warning: 'warning', danger: 'alert' };

export interface BadgeProps {
  children: ReactNode;
  tone?: keyof typeof styles.tone;
}

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  const icon = ICON[tone];
  return (
    <span className={cx('inline-flex min-w-0 max-w-full items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold', styles.tone[tone])}>
      {icon && <Icon name={icon} size="xs" />}
      <span className="min-w-0 truncate" title={typeof children === 'string' ? children : undefined}>{children}</span>
    </span>
  );
}
