import { cx } from '../../lib/cx';

// Both are the same flowchart on a 32 grid: one course leading to two, leaning a little. Lines only.
// public/favicon.svg repeats the small one. A test keeps them the same.
const DRAWING = {
  sm: { width: 2.2, path: 'M1.40 18.71L12.02 15.73L12.02 23.70L1.40 26.67ZM19.98 5.54L30.60 2.57L30.60 10.53L19.98 13.50ZM19.98 21.47L30.60 18.50L30.60 26.46L19.98 29.43ZM12.02 19.72L16.00 18.60L16.00 10.64L19.98 9.52M16.00 18.60L16.00 26.57L19.98 25.45' },
  lg: { width: 1.7, path: 'M1.15 17.60L11.05 14.82L11.05 22.25L1.15 25.02ZM11.05 14.82L13.52 16.68L13.52 24.11L3.62 26.88L1.15 25.02M11.05 22.25L13.52 24.11M18.47 5.32L28.38 2.55L28.38 9.97L18.47 12.75ZM28.38 2.55L30.85 4.40L30.85 11.83L20.95 14.60L18.47 12.75M28.38 9.97L30.85 11.83M18.47 20.17L28.38 17.40L28.38 24.82L18.47 27.60ZM28.38 17.40L30.85 19.25L30.85 26.68L20.95 29.45L18.47 27.60M28.38 24.82L30.85 26.68M13.52 17.84L16.00 17.15L16.00 9.73L18.47 9.03M16.00 17.15L16.00 24.58L18.47 23.88' },
};
const styles = { size: { sm: 'size-6', lg: 'size-16' } };

export interface LogoProps {
  /** `lg` shows the sides of the boxes, which would blur when small. */
  size?: 'sm' | 'lg';
  /** Gray, where it only stands in for a picture. */
  tone?: 'muted';
}

export function Logo({ size = 'sm', tone }: LogoProps) {
  const { width, path } = DRAWING[size];
  return (
    <svg data-logo={size} aria-hidden="true" viewBox="0 0 32 32" className={cx('shrink-0', tone ? 'text-muted' : 'text-accent', styles.size[size])}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
