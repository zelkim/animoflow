import type { ReactElement, ReactNode } from 'react';

export interface PopoverProps {
  /** The Button or IconButton that opens it. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Names it. Shown at the top unless `hideTitle`. */
  title: string;
  hideTitle?: boolean;
  /** `sm` fits a few choices, `lg` a small version of a page. */
  size?: 'sm' | 'lg';
  /** Called with a function that closes it. */
  children: (close: () => void) => ReactNode;
}
export const Popover = ({ trigger }: PopoverProps): ReactNode => trigger;
