import type { Preview } from '../../lib/preview';
import { TermColumn } from './TermColumn';

export const preview: Preview = {
  variants: {
    'First term of a year': () => <TermColumn year={1} term={1} academicYear="2023-2024" units={14} count={5} />,
    'Another term': () => <TermColumn term={2} academicYear="2023-2024" units={17} nonAcademicUnits={3} count={8} />,
    'Left blank': () => <TermColumn term={3} academicYear="2023-2024" units={0} count={0} />,
  },
  hostile: () => <TermColumn year={7} term={3} academicYear={null} units={10000.5} nonAcademicUnits={10000.5} count={199} />,
};
