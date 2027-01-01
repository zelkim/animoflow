import { useState } from 'react';
import type { CourseColor } from '../../lib/course-colors';
import type { Preview } from '../../lib/preview';
import { ColorPicker } from './ColorPicker';

function Example({ start = null }: { start?: CourseColor | null }) {
  const [value, setValue] = useState(start);
  return <ColorPicker label="Color" value={value} onChange={setValue} />;
}

export const preview: Preview = { variants: { None: () => <Example />, Chosen: () => <Example start="blue" /> } };
