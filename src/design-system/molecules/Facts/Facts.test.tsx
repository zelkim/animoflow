import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Facts } from './Facts';

it('[B1] each value is tied to its label', () => {
  renderUi(<Facts items={[{ label: 'Units', value: '3' }, { label: 'Taken', value: 'Year 1, Term 2' }]} />);
  expect(screen.getAllByRole('term').map((t) => t.textContent)).toEqual(['Units', 'Taken']);
  expect(screen.getAllByRole('definition').map((d) => d.textContent)).toEqual(['3', 'Year 1, Term 2']);
});
it('[B2] a detail belongs to its value, and is left out when there is none', () => {
  renderUi(<Facts items={[{ label: 'Units', value: '2', detail: '3 on ID 121–122' }, { label: 'Programs', value: '6' }]} />);
  expect(screen.getAllByRole('definition').map((d) => d.textContent)).toEqual(['2', '3 on ID 121–122', '6']);
});
