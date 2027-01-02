import { Button } from '../../atoms/Button';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Notice } from './Notice';

export const preview: Preview = {
  variants: {
    Info: () => <Notice title="One term has no courses">The checklist leaves Year 2, Term 3 blank.</Notice>,
    Success: () => <Notice tone="success" title="Version saved on this device" />,
    Warning: () => <Notice tone="warning" title="The source is incomplete">Only part of this checklist could be read.</Notice>,
    'Can be dismissed': () => <Notice tone="warning" title="ID 124 is borrowed" onDismiss={() => {}}>It shows the flowchart of ID 123.</Notice>,
    Danger: () => <Notice tone="danger" title="The refresh failed" action={<Button size="sm">Try again</Button>}>Showing what loaded earlier.</Notice>,
  },
  hostile: () => <Notice tone="warning" title={hostile.unbroken} action={<Button size="sm">Review</Button>}>{hostile.longTitle}</Notice>,
};
