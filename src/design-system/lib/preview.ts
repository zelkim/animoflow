import type { ComponentType } from 'react';

/** What a component shows on /design: one variant per state in its spec, and one with hostile data. */
export interface Preview {
  variants: Record<string, ComponentType>;
  hostile?: ComponentType;
}
