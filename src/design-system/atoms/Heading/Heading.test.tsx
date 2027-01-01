import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Heading } from './Heading';

it('[B1] has the heading level it is given, whatever its size', () => {
  renderUi(<Heading level={3} size="xl">Prerequisites</Heading>);
  expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Prerequisites');
});
it('[B2] can be the target of a link or label', () => {
  renderUi(<Heading level={2} id="notes">Notes</Heading>);
  expect(screen.getByRole('heading', { name: 'Notes' })).toHaveAttribute('id', 'notes');
});
