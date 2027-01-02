import { Popover as Base } from '@base-ui/react/popover';
import { useState, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { useReady } from '../../lib/useReady';

const styles = { size: { sm: 'max-w-tip', lg: 'w-popover' } };

export interface PopoverProps {
  /** The Button or IconButton that opens it. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Names it. Shown at the top unless `hideTitle`. */
  title: string;
  hideTitle?: boolean;
  /** `sm` fits a few choices, `lg` a small version of a page. */
  size?: keyof typeof styles.size;
  /** Called with a function that closes it. */
  children: (close: () => void) => ReactNode;
}

export function Popover({ trigger, title, hideTitle = false, size = 'sm', children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const ready = useReady();
  return (
    <Base.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <Base.Trigger render={trigger} disabled={!ready} data-waiting={!ready || undefined} />
      <Base.Portal>
        <Base.Positioner align="start" sideOffset={4} collisionPadding={8} className="z-30 outline-none">
          <Base.Popup className={cx(styles.size[size], 'popup-fit flex min-w-0 flex-col gap-3 overflow-y-auto overscroll-contain rounded-lg bg-raised p-3 appear duration-quick ease-out outline-none data-ending-style:transition-none data-starting-style:opacity-0 motion-safe:data-starting-style:scale-95')}>
            <Base.Title className={hideTitle ? 'sr-only' : 'text-sm font-medium wrap-anywhere text-ink'}>{title}</Base.Title>
            {children(() => setOpen(false))}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
