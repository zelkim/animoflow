import type { ButtonHTMLAttributes, Ref } from 'react';
import { cx } from '../../lib/cx';
import { usePendingAction, type Action } from '../../lib/usePendingAction';
import { Icon, type IconName } from '../Icon';
import { Spinner } from '../Spinner';

const styles = { size: { sm: 'size-8', md: 'size-10' } };

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style' | 'onClick' | 'children' | 'aria-label'> {
  icon: IconName;
  /** The only name this button has. Say what it does, such as "Close". */
  label: string;
  onClick?: Action | undefined;
  size?: keyof typeof styles.size;
  /** For on/off buttons. */
  pressed?: boolean;
  pending?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function IconButton({ icon, label, onClick, size = 'md', pressed, pending: pendingProp = false, type = 'button', ...rest }: IconButtonProps) {
  const { pending, run } = usePendingAction(onClick, pendingProp);
  return (
    <button
      {...rest}
      type={type}
      onClick={run}
      aria-label={label}
      aria-pressed={pressed}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      className={cx(
        'press inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-muted hover:bg-hover hover:text-ink',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress',
        styles.size[size],
      )}
    >
      {pending ? <Spinner /> : <Icon name={icon} />}
    </button>
  );
}
