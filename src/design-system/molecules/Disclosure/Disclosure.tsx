import type { ReactNode } from 'react';
export interface DisclosureProps {
  title: string;
  /** What is inside, in two or three words, such as "11 programs". */
  detail?: string;
  children: ReactNode;
}
export function Disclosure(_props: DisclosureProps) {
  return null;
}
