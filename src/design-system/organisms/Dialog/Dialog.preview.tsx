import { useState } from 'react';
import { Button } from '../../atoms/Button';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Dialog } from './Dialog';

function Example({ title = 'Share this version', description = 'Anyone with the link can open a copy.', beside }: { title?: string; description?: string; beside?: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onClose={close} title={title} description={description} beside={beside && <p>{beside}</p>} actions={<Button variant="primary" onClick={close}>Done</Button>} />
    </>
  );
}

export const preview: Preview = {
  variants: {
    "Open it": () => <Example />,
    "With a preview": () => <Example beside="A preview goes here." />,
  },
  hostile: () => <Example title={hostile.longTitle} description={hostile.unbroken} />,
};
