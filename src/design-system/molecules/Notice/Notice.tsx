import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../atoms/Icon';
import { IconButton } from '../../atoms/IconButton';
import { Text } from '../../atoms/Text';
import { cx } from '../../lib/cx';

const styles = {
  tone: {
    info: 'bg-field text-muted',
    success: 'bg-accent-soft text-accent',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
  },
};
const ICON: Record<keyof typeof styles.tone, IconName> = { info: 'info', success: 'success', warning: 'warning', danger: 'alert' };

export interface NoticeProps {
  title: string;
  children?: ReactNode;
  tone?: keyof typeof styles.tone;
  /** One Button that deals with it. */
  action?: ReactNode;
  /** Only for something that is fine to ignore. */
  onDismiss?: () => void;
}

export function Notice({ title, children, tone = 'info', action, onDismiss }: NoticeProps) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex min-w-0 flex-wrap items-start gap-3 rounded-lg border border-transparent px-4 py-3 text-sm', styles.tone[tone])}>
      <span className="flex h-lh items-center"><Icon name={ICON[tone]} size="md" /></span>
      <div className="min-w-0 flex-1">
        <Text size="sm" weight="semibold" tone="ink">{title}</Text>
        {children && <Text as="div" size="sm" tone="muted">{children}</Text>}
      </div>
      {action}
      {onDismiss && <span className="flex h-lh items-center"><IconButton icon="x" label="Dismiss" size="sm" onClick={onDismiss} /></span>}
    </div>
  );
}
