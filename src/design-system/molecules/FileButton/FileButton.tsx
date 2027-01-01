import { useEffect, useId, useRef } from 'react';
import { Icon } from '../../atoms/Icon';

export interface FileButtonProps {
  /** What it does, such as "Open a file". */
  children: string;
  /** Accepted file types, such as ".json". */
  accept: string;
  onFile: (file: File) => unknown;
}

export function FileButton({ children, accept, onFile }: FileButtonProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const take = (from: HTMLInputElement) => {
    const file = from.files?.[0];
    from.value = ''; // so the same file can be chosen again
    if (file) void onFile(file);
  };
  // A file can be chosen before the page's JavaScript runs. Nobody was listening then, so look once.
  useEffect(() => {
    if (input.current?.files?.length) take(input.current);
  }, []);
  return (
    <label htmlFor={id} className="press relative inline-flex min-h-9 min-w-0 max-w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent bg-field px-4 py-1 text-sm font-medium text-ink hover:bg-field-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent pointer-coarse:min-h-touch">
      <Icon name="upload" size="sm" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
      <input
        id={id}
        ref={input}
        type="file"
        accept={accept}
        className="absolute -inset-px size-full cursor-pointer opacity-0 pointer-coarse:min-h-touch"
        onChange={(event) => take(event.target)}
      />
    </label>
  );
}
