import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Spinner } from './Spinner';

it('[B1] with a label, it tells screen readers what is happening', () => {
  renderUi(<Spinner label="Saving" />);
  expect(screen.getByRole('status')).toHaveTextContent('Saving');
});
it('[B2] inside something already announced as busy, it stays silent', () => {
  renderUi(<Spinner />);
  expect(screen.queryByRole('status')).toBe(null);
});
