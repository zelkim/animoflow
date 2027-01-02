import { expect, it } from 'vitest';
import { renderUi, screen, within } from '@tests/render';
import { CoursePath, type CoursePathProps, type PathCourse } from './CoursePath';

const c = (code: string, more: Partial<PathCourse> = {}): PathCourse => ({ code, title: `${code} title`, units: 3, href: `/${code}`, ...more });
const draw = (props: Partial<CoursePathProps> = {}) => renderUi(<CoursePath course={{ code: 'MID', title: 'Middle', units: 3 }} before={[]} after={[]} noneBefore="Nothing" noneAfter="Nowhere" {...props} />);
const side = (name: string) => within(screen.getByRole('region', { name }));

it('[B1] shows what comes before and after, each leading to its course', () => {
  draw({ before: [c('A')], after: [c('B'), c('C')] });
  expect(side('Before this course').getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/A']);
  expect(side('After this course').getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/B', '/C']);
  expect(screen.getByText('MID, Middle, 3 units')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /MID/ })).toBe(null);
});
it('[B2] says in words whether a course has to be passed or only taken', () => {
  draw({ before: [c('A'), c('B', { soft: true })], after: [c('C'), c('D', { soft: true })] });
  expect(side('Before this course').getAllByRole('listitem').map((l) => l.firstChild?.textContent)).toEqual(['Pass it first:', 'Take it first, passing is not needed:']);
  expect(side('After this course').getAllByRole('listitem').map((l) => l.firstChild?.textContent)).toEqual(['Needs this course passed:', 'Needs this course taken:']);
});
it('[B3] explains only the arrows that are there', () => {
  const { unmount } = draw({ before: [c('A')] });
  expect([screen.queryByText('Has to be passed'), screen.queryByText('Only has to be taken')].map(Boolean)).toEqual([true, false]);
  unmount();
  const soft = draw({ after: [c('A', { soft: true })] });
  expect([screen.queryByText('Has to be passed'), screen.queryByText('Only has to be taken')].map(Boolean)).toEqual([false, true]);
  soft.unmount();
  draw();
  expect([screen.queryByText('Has to be passed'), screen.queryByText('Only has to be taken')]).toEqual([null, null]);
});
it('[B4] a side without courses says why', () => {
  draw();
  expect([side('Before this course').getByText('Nothing'), side('After this course').getByText('Nowhere')].every((e) => e.checkVisibility?.() ?? true)).toBe(true);
  expect(screen.queryAllByRole('listitem')).toEqual([]);
});
it('[B5] courses taken in the same term stand with the course itself', () => {
  draw({ together: [c('LAB')] });
  expect(side('Take together with').getByRole('link')).toHaveAttribute('href', '/LAB');
});
it('[B6] a long side shows its first few, and the rest on request', async () => {
  const { user } = draw({ after: Array.from({ length: 9 }, (_, i) => c(`C${i}`)), first: 6 });
  expect(side('After this course').getAllByRole('link')).toHaveLength(6);
  await user.click(screen.getByRole('button', { name: 'View 3 more' }));
  expect(side('After this course').getByRole('link', { name: /^C6,/ })).toHaveFocus();
});
