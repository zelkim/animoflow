import { expect, it } from 'vitest';
import { fireEvent, renderUi, screen } from '@tests/render';
import { FileView } from './FileView';

it('[B1] shows a PDF in a frame named after the file', () => {
  renderUi(<FileView src="/file" name="checklist.pdf" type="application/pdf" />);
  const frame = screen.getByTitle('checklist.pdf');
  expect([frame.tagName, frame.getAttribute('src')]).toEqual(['IFRAME', '/file']);
});
it('[B2] shows a picture with its name as the description', () => {
  renderUi(<FileView src="/file" name="page 1.png" type="image/png" />);
  expect(screen.getByRole('img', { name: 'page 1.png' })).toHaveAttribute('src', '/file');
});
it('[B3] always offers to open the file on its own, and says so when a picture cannot be shown', () => {
  renderUi(<FileView src="/file" name="page 1.png" type="image/png" />);
  expect(screen.getByRole('link', { name: 'Open page 1.png in a new tab' })).toHaveAttribute('href', '/file');
  fireEvent.error(screen.getByRole('img'));
  expect(screen.getByText('This picture could not be shown')).toBeVisible();
});
