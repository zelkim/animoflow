import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Stack } from './Stack';

it('[B1] as a list, it keeps list meaning for screen readers', () => {
  renderUi(<Stack as="ul"><Stack as="li">One</Stack><Stack as="li">Two</Stack></Stack>);
  expect(screen.getByRole('list').children).toHaveLength(2);
  expect(screen.getAllByRole('listitem').map((n) => n.textContent)).toEqual(['One', 'Two']);
});
