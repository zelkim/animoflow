import { Tabs as Base } from '@base-ui/react/tabs';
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

export function Tabs({ label, value, options, onChange, children }: TabsProps) {
  const list = (
    <Base.List aria-label={label} className="inline-flex min-w-0 max-w-full rounded-lg bg-field p-0.5">
      {options.map((o) => (
        <Base.Tab key={o.value} value={o.value} className="min-h-8 min-w-0 rounded-md px-3 py-0.5 text-sm font-medium wrap-anywhere text-muted transition-colors hover:text-ink data-active:bg-field-hover data-active:text-ink pointer-coarse:min-h-touch">
          {o.label}
        </Base.Tab>
      ))}
    </Base.List>
  );
  return (
    <Base.Root value={value} onValueChange={(next: string) => onChange(next)} className="contents">
      {children({ list, panel: (content) => <Base.Panel value={value} className="contents">{content}</Base.Panel> })}
    </Base.Root>
  );
}
