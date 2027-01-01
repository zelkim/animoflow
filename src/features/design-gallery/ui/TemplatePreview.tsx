import { templatePages } from '../model/gallery';

export function TemplatePreview({ slug }: { slug: string }) {
  const page = templatePages.find((p) => p.slug === slug);
  return page ? <page.View /> : null;
}
