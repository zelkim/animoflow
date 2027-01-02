import type { ComponentType } from 'react';
import { previews } from '@/design-system/previews';
import { slug } from './slug';

export const HOSTILE = 'Hostile data';

export const components = previews.map(({ name, level, summary, preview }) => ({
  name,
  level,
  summary,
  variants: Object.entries({ ...preview.variants, ...(preview.hostile ? { [HOSTILE]: preview.hostile } : {}) }).map(
    ([label, View]: [string, ComponentType]) => ({ label, View, slug: slug(name, label) }),
  ),
}));

/** Templates are whole pages, so each variant gets its own address. */
export const templatePages = components.filter((c) => c.level === 'templates').flatMap((c) => c.variants);
