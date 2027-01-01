import type { ReactNode } from 'react';

export interface TabsProps {
  /** Names the choice for screen readers, such as "View". */
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  /** Draws the page around the row of tabs and the chosen content. */
  children: (parts: { list: ReactNode; panel: (content: ReactNode) => ReactNode }) => ReactNode;
}
export const Tabs = (_props: TabsProps): ReactNode => null;
