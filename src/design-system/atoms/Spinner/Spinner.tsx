export interface SpinnerProps {
  /** What is happening, such as "Saving". Leave out when the parent is already announced as busy. */
  label?: string;
}

export function Spinner({ label }: SpinnerProps) {
  const ring = <span aria-hidden="true" className="inline-block size-4 animate-spin motion-reduce:animate-breathe rounded-full border-2 border-current border-t-transparent" />;
  if (!label) return ring;
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-muted">
      {ring}
      {label}
    </span>
  );
}
