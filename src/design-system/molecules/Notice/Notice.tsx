import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';
import { cx } from '../../lib/cx';

const styles = {
  tone: {
    info: 'border-line-strong bg-raised text-muted',
    success: 'border-transparent bg-accent-soft text-accent',
    warning: 'border-transparent bg-warning-soft text-warning',
    danger: 'border-transparent bg-danger-soft text-danger',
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
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex min-w-0 flex-wrap items-start gap-3 rounded-md border p-3', styles.tone[tone])}>
      <span className="mt-0.5"><Icon name={ICON[tone]} size="lg" /></span>
      <div className="min-w-0 flex-1">
        <Text size="sm" weight="semibold" tone="ink">{title}</Text>
        {children && <Text as="div" size="sm">{children}</Text>}
      </div>
      {action}
    </div>
  );
}
