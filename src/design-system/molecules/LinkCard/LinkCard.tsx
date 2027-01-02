import { Logo } from '../../atoms/Logo';

export interface LinkCardProps {
  href: string;
  title: string;
  /** One or two short sentences. */
  detail: string;
}

export function LinkCard({ href, title, detail }: LinkCardProps) {
  return (
    <a href={href} className="block h-full min-w-0 overflow-hidden rounded-xl border border-transparent bg-field transition-colors hover:bg-field-hover">
      {/* Stands in for a picture of the flowchart. */}
      <span className="flex h-canvas-thumb items-center justify-center bg-field"><Logo size="lg" tone="muted" /></span>
      <span className="flex min-w-0 flex-col gap-1 p-4">
        <span className="text-md font-semibold tracking-tight wrap-anywhere text-ink">{title}</span>
        <span className="text-sm wrap-anywhere text-muted">{detail}</span>
      </span>
    </a>
  );
}
