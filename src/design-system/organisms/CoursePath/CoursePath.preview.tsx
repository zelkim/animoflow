import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { CoursePath, type PathCourse } from './CoursePath';

const course = (code: string, title: string, more: Partial<PathCourse> = {}): PathCourse => ({ code, title, units: 3, href: '#CoursePath', ...more });
const middle = { code: 'CCPROG2', title: 'Programming with Structured Data Types', units: 3 };
const none = { noneBefore: 'Nothing. It can be taken right away.', noneAfter: 'No other course needs it.' };
const after = [course('CCINFOM', 'Information Management', { detail: '6 programs' }), course('CCPROG3', 'Object-Oriented Programming', { detail: '6 programs' }), course('CCDSALG', 'Data Structures and Algorithms', { soft: true, detail: '6 programs' })];

export const preview: Preview = {
  variants: {
    'Both sides': () => <CoursePath course={middle} before={[course('CCPROG1', 'Logic Formulation')]} after={after} {...none} />,
    'Nothing before': () => <CoursePath course={middle} before={[]} after={after.slice(0, 1)} {...none} />,
    'On its own': () => <CoursePath course={middle} before={[]} after={[]} {...none} />,
    'With a laboratory': () => <CoursePath course={middle} before={[course('CCPROG1', 'Logic Formulation', { soft: true })]} together={[course('LBYPROG', 'Programming Laboratory', { units: 1 })]} after={[]} {...none} />,
    Long: () => <CoursePath course={middle} before={[]} after={['A', 'B', 'C', 'D'].map((c) => course(`COURSE${c}`, `Course ${c}`))} first={2} {...none} />,
  },
  hostile: () => <CoursePath course={{ code: hostile.longCode, title: hostile.longTitle, units: null }} before={[course(hostile.longCode, hostile.longTitle, { detail: hostile.unbroken })]} after={[course(hostile.unbroken, hostile.unbroken)]} {...none} />,
};
