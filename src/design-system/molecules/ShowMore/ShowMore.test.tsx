import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { ShowMore } from './ShowMore';

const links = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `${i}`, content: <a href={`/${i}`}>{`Course ${i}`}</a> }));
const texts = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `${i}`, content: `Text ${i}` }));

it('[B1] shows the first ones and says exactly how many more there are', () => {
  renderUi(<ShowMore items={links(9)} first={6} label="Courses" />);
  expect(screen.getByRole('list', { name: 'Courses' }).children).toHaveLength(6);
  expect(screen.getByRole('button').textContent).toBe('View 3 more');
});
it.each([0, 5, 6])('[B2] with %i of 6 there is nothing more to view', (n) => {
  renderUi(<ShowMore items={links(n)} first={6} />);
  expect([screen.queryAllByRole('link').length, screen.queryByRole('button')]).toEqual([n, null]);
});
it('[B3] pressing it shows the rest in place, and the keyboard goes on from the first new one', async () => {
  const { user } = renderUi(<ShowMore items={links(9)} first={6} />);
  await user.click(screen.getByRole('button', { name: 'View 3 more' }));
  expect([screen.getAllByRole('link').length, screen.queryByRole('button')]).toEqual([9, null]);
  expect(screen.getByRole('link', { name: 'Course 6' })).toHaveFocus();
});
it('[B4] items that cannot be pressed get the focus themselves', async () => {
  const { user } = renderUi(<ShowMore items={texts(3)} first={1} layout="flow" />);
  await user.click(screen.getByRole('button', { name: 'View 2 more' }));
  expect(screen.getByText('Text 1')).toHaveFocus();
});
