import { useState } from 'react';
import { Stack } from '../../atoms/Stack';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CourseBox } from './CourseBox';

function Example() {
  const [selected, setSelected] = useState(true);
  return <CourseBox code="CSSWENG" title="Software Engineering" units={3} selected={selected} onSelect={() => setSelected(!selected)} />;
}

export const preview: Preview = {
  variants: {
    Dimmed: () => <CourseBox code="CCPROG1" units={3} dimmed />,
    Plain: () => <CourseBox code="CCPROG1" units={3} />,
    Selectable: () => <Example />,
    "Non-academic": () => <CourseBox code="NSTP-01" units={3} nonAcademic />,
    "Units not set": () => <CourseBox code="STELEC1" units={null} />,
    'Long codes': () => <Stack gap="sm"><CourseBox code="NSTPCW2/LT2/RO2" units={3} nonAcademic /><CourseBox code="THESIS WRITING 1" units={3} /></Stack>,
    "With a requirement": () => <CourseBox code="PRCACTY" units={6} note="CGPA of 2.0" />,
  },
  hostile: () => <Stack gap="sm"><CourseBox code={hostile.unbroken} units={null} note={hostile.longTitle} /><CourseBox code={hostile.longCode} units={1.5} nonAcademic /></Stack>,
};
