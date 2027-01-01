import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Icon, type IconName } from '../Icon';

const styles = {
  tone: {
    neutral: 'border-line-strong bg-raised text-body',
    accent: 'border-transparent bg-accent-soft text-accent',
    warning: 'border-transparent bg-warning-soft text-warning',
    danger: 'border-transparent bg-danger-soft text-danger',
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
    <span className={cx('inline-flex min-w-0 max-w-full items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium', styles.tone[tone])}>
      {icon && <Icon name={icon} size="sm" />}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}
