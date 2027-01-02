import { Box } from '../../atoms/Box';
import { Button } from '../../atoms/Button';
import { Stack } from '../../atoms/Stack';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CourseBox } from '../../molecules/CourseBox';
import { CanvasPage } from './CanvasPage';

const canvas = <Box padding="lg"><Stack direction="row" gap="lg" wrap><CourseBox code="CCPROG1" units={3} /><CourseBox code="CCPROG2" units={3} /></Stack></Box>;

export const preview: Preview = {
  variants: {
    Full: () => <CanvasPage title="BSCS-ST, ID 123" canvasLabel="Flowchart" canvas={canvas} tools={<Button size="sm">Fit to screen</Button>} side={<Text>Electives</Text>} sideLabel="Options" />,
    'Canvas only': () => <CanvasPage title="BSCS-ST, ID 123" canvasLabel="Flowchart" canvas={canvas} />,
  },
  hostile: () => <CanvasPage title={hostile.longTitle} canvasLabel="Flowchart" canvas={canvas} tools={<Button size="sm">{hostile.unbroken}</Button>} side={<Text>{hostile.unbroken}</Text>} sideLabel="Options" />,
};
