import type { ReactNode } from 'react';

export interface ShowMoreProps {
  items: readonly { key: string; content: ReactNode }[];
  /** How many are shown at first. */
  first: number;
  /** `list` one below the other, `grid` in columns, `flow` short texts side by side. */
  layout?: 'list' | 'grid' | 'flow';
  /** Space between items that are more than a line each. */
  apart?: boolean;
  /** Names the list for screen readers. */
  label?: string;
}

export function ShowMore(_props: ShowMoreProps) {
  return <ul />;
}
