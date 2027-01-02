import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Grid } from './Grid';

it('[B1] keeps its items in reading order', () => {
  renderUi(<Grid as="ul"><li>One</li><li>Two</li></Grid>);
  expect(screen.getByRole('list')).toHaveTextContent('OneTwo');
});
