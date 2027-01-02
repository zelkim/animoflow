import { useState } from 'react';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { Switch } from './Switch';

function Example({ start = false, label = 'Include my grades', hint = 'Anyone with the link sees them.' }: { start?: boolean; label?: string; hint?: string }) {
  const [on, setOn] = useState(start);
  return <Switch label={label} hint={hint} checked={on} onChange={setOn} />;
}

export const preview: Preview = {
  variants: { Off: () => <Example />, On: () => <Example start />, Disabled: () => <Switch label="My grades" checked={false} onChange={() => {}} disabled /> },
  hostile: () => <Example label={hostile.longTitle} hint={hostile.unbroken} />,
};
