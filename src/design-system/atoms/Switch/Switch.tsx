import type { ReactNode } from 'react';
export interface SwitchProps {
  label: string;
  /** What it does, in one sentence. */
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}
export const Switch = (_props: SwitchProps): ReactNode => null;
