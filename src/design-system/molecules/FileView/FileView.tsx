import { useState } from 'react';
import { Icon } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';

export interface FileViewProps {
  src: string;
  /** The file's own name. */
  name: string;
  /** Such as "application/pdf" or "image/png". */
  type: string;
}

/** Fills its parent. */
export function FileView({ src, name, type }: FileViewProps) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex min-w-0 items-center border-b border-line-faint px-4 py-2 text-sm">
        <a href={src} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent pointer-coarse:min-h-touch">
          <span className="min-w-0 wrap-anywhere">{`Open ${name} in a new tab`}</span>
          <Icon name="external" size="xs" />
        </a>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {broken ? (
          <div className="flex flex-col gap-1 p-4"><Text weight="semibold">This picture could not be shown</Text><Text tone="muted">Open it in a new tab, or ask for another file.</Text></div>
        ) : type.startsWith('image/') ? (
          <img src={src} alt={name} onError={() => setBroken(true)} className="mx-auto block max-w-full" />
        ) : (
          <iframe src={src} title={name} className="block h-full w-full border-0" />
        )}
      </div>
    </div>
  );
}
