import type { Preview } from './lib/preview';
import registry from './registry.json';

export interface ComponentPreview {
  name: string;
  level: string;
  summary: string;
  preview: Preview;
}

const files = import.meta.glob<{ preview: Preview }>('./*/*/*.preview.tsx', { eager: true });

/** Every registered component with its previews, in registry order. Only /design uses this. */
export const previews: ComponentPreview[] = registry.flatMap(({ name, level, summary }) => {
  const file = files[`./${level}/${name}/${name}.preview.tsx`];
  return file ? [{ name, level, summary, preview: file.preview }] : [];
});
