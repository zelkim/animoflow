import { Box } from '../../atoms/Box';
import { Button } from '../../atoms/Button';
import { Stack } from '../../atoms/Stack';
import { Text } from '../../atoms/Text';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CourseBox } from '../../molecules/CourseBox';
import { AppHeader } from '../../organisms/AppHeader';
import { AppShell } from '../AppShell';
import { CanvasPage } from './CanvasPage';

const header = <AppHeader links={[{ label: 'Design', href: '/design' }]} current="" />;
const canvas = <Box padding="lg"><Stack direction="row" gap="lg" wrap><CourseBox code="CCPROG1" units={3} /><CourseBox code="CCPROG2" units={3} /></Stack></Box>;

export const preview: Preview = {
  variants: {
    Full: () => <AppShell header={header}><CanvasPage title="BSCS-ST, ID 123" canvasLabel="Flowchart" canvas={canvas} tools={<Button size="sm">Fit to screen</Button>} side={<Text>Electives</Text>} sideLabel="Options" /></AppShell>,
    'Canvas only': () => <AppShell header={header}><CanvasPage title="BSCS-ST, ID 123" canvasLabel="Flowchart" canvas={canvas} /></AppShell>,
  },
  hostile: () => <AppShell header={header}><CanvasPage title={hostile.longTitle} canvasLabel="Flowchart" canvas={canvas} tools={<Button size="sm">{hostile.unbroken}</Button>} side={<Text>{hostile.unbroken}</Text>} sideLabel="Options" /></AppShell>,
};
