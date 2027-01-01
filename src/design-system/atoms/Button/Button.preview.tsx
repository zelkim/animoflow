import { Stack } from '../Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Button } from './Button';

export const preview: Preview = {
  variants: {
    Variants: () => <Stack direction="row" gap="sm" wrap><Button variant="primary">Save version</Button><Button>Share</Button><Button variant="ghost">Cancel</Button><Button variant="danger">Delete version</Button></Stack>,
    Small: () => <Button size="sm" icon="retry">Try again</Button>,
    Disabled: () => <Button disabled>Save version</Button>,
    Busy: () => <Button variant="primary" pending>Save version</Button>,
    "Click me": () => <Button onClick={() => new Promise((done) => setTimeout(done, 1500))}>Save for 1.5 seconds</Button>,
  },
  hostile: () => <Button>{hostile.unbroken}</Button>,
};
