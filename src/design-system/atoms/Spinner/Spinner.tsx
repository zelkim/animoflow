import { Icon, type IconProps } from '../Icon';

export interface SpinnerProps {
  /** What is happening, such as "Saving". Leave out when the parent is already announced as busy. */
  label?: string;
  size?: IconProps['size'];
}

export function Spinner({ label, size = 'sm' }: SpinnerProps) {
  const ring = <span className="inline-flex animate-spin motion-reduce:animate-breathe"><Icon name="loader" size={size} /></span>;
  if (!label) return ring;
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-muted">
      {ring}
      {label}
    </span>
  );
}
