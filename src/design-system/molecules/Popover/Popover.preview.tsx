import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Popover } from './Popover';

export const preview: Preview = {
  variants: {
    Small: () => <Popover trigger={<Button>Open</Button>} title="Grade">{(close) => <Button size="sm" onClick={close}>Done</Button>}</Popover>,
    Large: () => <Popover trigger={<Button>Open</Button>} title="New flowchart" size="lg">{() => <Text>Pick a program.</Text>}</Popover>,
  },
  hostile: () => <Popover trigger={<Button>{hostile.longTitle}</Button>} title={hostile.unbroken}>{() => <Text>{hostile.unbroken}</Text>}</Popover>,
};
