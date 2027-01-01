import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../lib/cx';
import { usePendingAction, type Action } from '../../lib/usePendingAction';
import { Icon, type IconName } from '../Icon';
import { Spinner } from '../Spinner';

const styles = {
  variant: {
    primary: 'bg-accent-fill text-on-accent hover:bg-accent-fill-hover',
    secondary: 'bg-control text-ink hover:bg-control-strong',
    ghost: 'text-body hover:bg-hover hover:text-ink',
    danger: 'bg-danger-soft text-danger hover:bg-danger hover:text-panel',
  },
  size: { sm: 'min-h-8 px-3 py-1 text-sm pointer-coarse:min-h-touch', md: 'min-h-10 px-4 py-2 text-md pointer-coarse:min-h-touch' },
};

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style' | 'onClick'> {
  children: ReactNode;
  /** Return a promise and the button shows it is busy, ignoring clicks until it settles. */
  onClick?: Action | undefined;
  variant?: keyof typeof styles.variant;
  size?: keyof typeof styles.size;
  icon?: IconName;
  pending?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({ children, onClick, variant = 'secondary', size = 'md', icon, pending: pendingProp = false, type = 'button', ...rest }: ButtonProps) {
  const { pending, run } = usePendingAction(onClick, pendingProp);
  return (
    <button
      {...rest}
      type={type}
      onClick={run}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      className={cx(
        'press relative inline-flex min-w-0 max-w-full items-center justify-center rounded-md font-semibold',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress',
        styles.variant[variant],
        styles.size[size],
      )}
    >
      {/* The label keeps its place while busy, so the width never changes. */}
      <span className={cx('inline-flex min-w-0 items-center gap-2', pending && 'opacity-0')}>
        {icon && <Icon name={icon} size={size} />}
        <span className="min-w-0 wrap-anywhere">{children}</span>
      </span>
      {pending && <span className="absolute inset-0 flex items-center justify-center"><Spinner size={size} /></span>}
    </button>
  );
}
