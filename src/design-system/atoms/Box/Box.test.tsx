import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Box } from './Box';

it('[B1] renders as the landmark it is asked to be, with its name', () => {
  renderUi(<Box as="aside" label="Options">Electives</Box>);
  expect(screen.getByRole('complementary', { name: 'Options' })).toHaveTextContent('Electives');
});
it('[B2] a scrolling box can be reached with the keyboard', async () => {
  const { user } = renderUi(<Box scroll label="Flowchart">Wide</Box>);
  await user.tab();
  expect(screen.getByRole('region', { name: 'Flowchart' })).toHaveFocus();
});
