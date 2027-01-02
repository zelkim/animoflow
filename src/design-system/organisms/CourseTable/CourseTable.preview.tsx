import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CourseTable } from './CourseTable';

const rows = [
  { id: 'a', code: 'CCPROG2', title: 'Programming with Structured Data Types', units: 3, requisites: 'h: CCPROG1' },
  { id: 'b', code: 'CCDSALG', title: 'Data Structures and Algorithms', units: 3, requisites: 's: CCPROG2, CCDSTRU', color: 'blue' as const, comment: 'Retake with Ana' },
  { id: 'c', code: 'NSTP-01', title: 'National Service Training Program Phase 1', units: 3, nonAcademic: true },
];

export const preview: Preview = {
  variants: {
    'A term': () => <CourseTable title="Term 2" rows={rows} total="6(3)" />,
    'With a picked course': () => <CourseTable title="Term 2" rows={rows} total="6(3)" selected="a" onSelect={() => {}} />,
    'With one more column': () => <CourseTable title="Term 2" rows={rows} total="6(3)" extra={{ title: 'Grade', cell: () => '3.5', total: '3.50' }} />,
    'Without a total': () => <CourseTable title="No fixed term" rows={rows} />,
  },
  hostile: () => <CourseTable title={hostile.longTitle} total="10,000.5(99)" rows={[{ id: 'x', code: hostile.longCode, title: hostile.unbroken, units: null, requisites: `h: ${hostile.unbroken}` }]} />,
};
