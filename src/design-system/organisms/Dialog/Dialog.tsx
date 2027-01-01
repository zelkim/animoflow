import { Dialog as Base } from '@base-ui/react/dialog';
import type { ReactNode } from 'react';
import { IconButton } from '../../atoms/IconButton';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** One sentence on what this is for or what will happen. */
  description: string;
  children?: ReactNode;
  /** Makes the dialog wide, with this beside its content, or below it on a small screen. */
  beside?: ReactNode;
  /** Buttons, main action last. */
  actions?: ReactNode;
}

export function Dialog({ open, onClose, title, description, children, actions }: DialogProps) {
  return (
    <Base.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-40 bg-scrim transition-opacity duration-standard data-ending-style:opacity-0 data-ending-style:duration-quick data-starting-style:opacity-0" />
        <Base.Viewport className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto p-4">
          <Base.Popup className="flex max-h-full w-full max-w-dialog min-w-0 flex-col gap-4 overflow-y-auto rounded-lg border border-line bg-base p-6 appear duration-standard ease-out data-ending-style:opacity-0 data-ending-style:duration-quick data-starting-style:opacity-0 motion-safe:data-ending-style:scale-95 motion-safe:data-starting-style:scale-95">
            <div className="flex min-w-0 items-start gap-3">
              <div className="min-w-0 flex-1">
                <Base.Title className="text-lg font-semibold tracking-tight wrap-anywhere text-ink">{title}</Base.Title>
                <Base.Description className="text-sm wrap-anywhere text-muted">{description}</Base.Description>
              </div>
              <Base.Close render={<IconButton icon="x" label="Close" size="sm" />} />
            </div>
            {children}
            {actions && <div className="flex flex-wrap justify-end gap-2">{actions}</div>}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
}
