import type { ReactNode } from 'react';
import { Text } from '../../atoms/Text';

export interface FactsProps {
  /** `detail` says what is unusual about the value, in a few words. */
  items: readonly { label: string; value: ReactNode; detail?: string | undefined }[];
}

export function Facts({ items }: FactsProps) {
  return (
    <dl className="flex min-w-0 flex-wrap gap-x-10 gap-y-4">
      {items.map(({ label, value, detail }) => (
        <div key={label} className="flex min-w-0 flex-col gap-0.5">
          <Text as="dt" size="xs" tone="muted">{label}</Text>
          <Text as="dd" size="md" weight="medium">{value}</Text>
          {detail && <Text as="dd" size="xs" tone="muted">{detail}</Text>}
        </div>
      ))}
    </dl>
  );
}
