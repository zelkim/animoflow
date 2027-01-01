import type { ReactNode } from 'react';
import { cx } from '../../lib/cx';

const styles = {
  size: { xs: 'text-xs', sm: 'text-sm', md: 'text-md', lg: 'text-lg' },
  tone: { body: 'text-body', ink: 'text-ink', muted: 'text-muted', accent: 'text-accent', danger: 'text-danger', warning: 'text-warning' },
  weight: { normal: 'font-normal', medium: 'font-medium', semibold: 'font-semibold' },
  lines: { 1: 'line-clamp-1', 2: 'line-clamp-2', 3: 'line-clamp-3' },
};

export interface TextProps {
  children?: ReactNode;
  as?: 'p' | 'span' | 'div' | 'dt' | 'dd';
  size?: keyof typeof styles.size;
  tone?: keyof typeof styles.tone;
  weight?: keyof typeof styles.weight;
  /** For course codes and IDs. */
  mono?: boolean;
  /** Cuts the text after this many lines. The full text stays in the title. */
  lines?: keyof typeof styles.lines;
  id?: string;
}

export function Text({ children, as: Tag = 'p', size = 'md', tone = 'body', weight = 'normal', mono = false, lines, id }: TextProps) {
  return (
    <Tag
      id={id}
      title={lines && typeof children === 'string' ? children : undefined}
      className={cx('min-w-0 wrap-anywhere', styles.size[size], styles.tone[tone], styles.weight[weight], mono && 'font-mono', lines && styles.lines[lines])}
    >
      {children}
    </Tag>
  );
}
