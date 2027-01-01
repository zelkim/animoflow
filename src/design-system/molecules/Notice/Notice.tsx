import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';
import { cx } from '../../lib/cx';

const styles = {
  tone: {
    info: 'border-line text-muted',
    success: 'border-accent/30 bg-accent-soft text-accent',
    warning: 'border-warning/30 bg-warning-soft text-warning',
    danger: 'border-danger/30 bg-danger-soft text-danger',
  },
};
const ICON: Record<keyof typeof styles.tone, IconName> = { info: 'info', success: 'success', warning: 'warning', danger: 'alert' };

export interface NoticeProps {
  title: string;
  children?: ReactNode;
  tone?: keyof typeof styles.tone;
  /** One Button that deals with it. */
  action?: ReactNode;
}

export function Notice({ title, children, tone = 'info', action }: NoticeProps) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex min-w-0 flex-wrap items-start gap-2 rounded-lg border p-3 text-sm', styles.tone[tone])}>
      <span className="flex h-lh items-center"><Icon name={ICON[tone]} size="sm" /></span>
      <div className="min-w-0 flex-1">
        <Text size="sm" weight="semibold" tone="ink">{title}</Text>
        {children && <Text as="div" size="sm" tone="muted">{children}</Text>}
      </div>
      {action}
    </div>
  );
}
