import type { ReactNode } from 'react';

export interface LinkCardProps {
  href: string;
  title: string;
  /** One or two short sentences. */
  detail: string;
}
export const LinkCard = (_props: LinkCardProps): ReactNode => null;
