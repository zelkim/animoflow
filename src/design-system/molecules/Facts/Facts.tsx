import type { ReactNode } from 'react';

export interface FactsProps {
  items: readonly { label: string; value: ReactNode; detail?: string | undefined }[];
}
export function Facts(_props: FactsProps) {
  return <dl />;
}
