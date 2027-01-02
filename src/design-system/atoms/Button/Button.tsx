import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../lib/cx';
import { usePendingAction, type Action } from '../../lib/usePendingAction';
import { Icon, type IconName } from '../Icon';
import { Spinner } from '../Spinner';

const styles = {
  variant: {
    primary: 'border-transparent bg-accent text-on-accent hover:bg-accent-hover',
    secondary: 'border-transparent bg-field text-ink hover:bg-field-hover',
    ghost: 'border-transparent text-ink hover:bg-hover',
    danger: 'border-transparent bg-danger-fill text-ink hover:bg-danger-fill-hover',
  },
  size: { sm: 'min-h-8 px-3 py-0.5 pointer-coarse:min-h-touch', md: 'min-h-9 px-4 py-1 pointer-coarse:min-h-touch' },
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
        'press relative inline-flex min-w-0 max-w-full items-center justify-center rounded-md border text-sm font-medium',
        // Waiting for the page lasts a moment, so it is not dimmed: that would flash on every visit.
        'disabled:cursor-not-allowed disabled:not-data-waiting:opacity-50 aria-disabled:cursor-progress',
        styles.variant[variant],
        styles.size[size],
      )}
    >
      {/* The label keeps its place while busy, so the width never changes. */}
      <span className={cx('inline-flex min-w-0 items-center gap-2', pending && 'opacity-0')}>
        {icon && <Icon name={icon} size="sm" />}
        <span className="min-w-0 wrap-anywhere">{children}</span>
      </span>
      {pending && <span className="absolute inset-0 flex items-center justify-center"><Spinner /></span>}
    </button>
  );
}
