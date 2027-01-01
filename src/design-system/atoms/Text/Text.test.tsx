import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Text } from './Text';

it('[B1] shows its text in the element it is asked to use', () => {
  renderUi(<Text as="span">Ready</Text>);
  expect(screen.getByText('Ready').tagName).toBe('SPAN');
});
it('[B2] text cut to a number of lines keeps the full text in its title', () => {
  renderUi(<Text lines={2}>A very long course title</Text>);
  expect(screen.getByText('A very long course title')).toHaveAttribute('title', 'A very long course title');
});
it('[B3] uncut text has no title', () => {
  renderUi(<Text>Short</Text>);
  expect(screen.getByText('Short')).not.toHaveAttribute('title');
});
