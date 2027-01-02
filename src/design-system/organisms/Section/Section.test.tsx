import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Section } from './Section';

it('[B1] is a region named by its title, with its description and content', () => {
  renderUi(<Section title="Options" description="Courses you can choose from.">Electives</Section>);
  const region = screen.getByRole('region', { name: 'Options' });
  expect(region).toHaveTextContent('Courses you can choose from.');
  expect(region).toHaveTextContent('Electives');
  expect(screen.getByRole('heading', { level: 2, name: 'Options' })).toBeVisible();
});
it('[B2] shows its actions beside the title', () => {
  renderUi(<Section title="Notes" actions={<button type="button">Edit</button>}>A</Section>);
  expect(screen.getByRole('button', { name: 'Edit' })).toBeVisible();
});
it('[B3] can be linked to', () => {
  renderUi(<Section title="Notes" anchor="notes">A</Section>);
  expect(screen.getByRole('region', { name: 'Notes' })).toHaveAttribute('id', 'notes');
});
