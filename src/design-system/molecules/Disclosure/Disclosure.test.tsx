import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Disclosure } from './Disclosure';

const example = <Disclosure title="Computer Studies" detail="11 programs"><a href="/x">BSCS-ST</a></Disclosure>;

it('[B1] starts closed, with its content off the page', () => {
  renderUi(example);
  expect(screen.getByRole('button', { name: 'Computer Studies 11 programs' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('link')).toBe(null);
});
it('[B2] opens and closes with the mouse and the keyboard', async () => {
  const { user } = renderUi(example);
  await user.click(screen.getByRole('button'));
  expect(screen.getByRole('link', { name: 'BSCS-ST' })).toBeVisible();
  expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  await user.keyboard('{Enter}');
  expect(screen.queryByRole('link')).toBe(null);
});
it('[B3] is a heading, so people can jump to it', () => {
  renderUi(example);
  expect(screen.getByRole('heading', { level: 2, name: 'Computer Studies 11 programs' })).toBeVisible();
});
it('[B4] an icon stands before the title and is not read out', () => {
  renderUi(<Disclosure title="Computer Studies" icon="laptop"><p>x</p></Disclosure>);
  const button = screen.getByRole('button', { name: 'Computer Studies' });
  expect(button.firstElementChild?.tagName).toBe('svg');
});
