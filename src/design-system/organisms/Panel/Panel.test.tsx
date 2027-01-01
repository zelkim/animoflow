import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Panel } from './Panel';

it('[B1] is a region named by its title', () => {
  renderUi(<Panel title="Options">Electives</Panel>);
  expect(screen.getByRole('region', { name: 'Options' })).toHaveTextContent('Electives');
  expect(screen.getByRole('heading', { level: 2, name: 'Options' })).toBeVisible();
});
it('[B2] two panels with the same title keep separate names', () => {
  renderUi(<><Panel title="Notes">A</Panel><Panel title="Notes">B</Panel></>);
  expect(screen.getAllByRole('region', { name: 'Notes' }).map((n) => n.textContent)).toEqual(['NotesA', 'NotesB']);
});
it('[B3] shows its actions beside the title, and its icon only when it has one', () => {
  const { container, rerender } = renderUi(<Panel title="Notes" actions={<button type="button">Edit</button>}>A</Panel>);
  expect(screen.getByRole('button', { name: 'Edit' })).toBeVisible();
  expect(container.querySelectorAll('svg')).toHaveLength(0);
  rerender(<Panel title="Notes" icon="note">A</Panel>);
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});
