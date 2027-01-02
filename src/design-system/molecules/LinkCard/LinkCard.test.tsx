import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { LinkCard } from './LinkCard';

it('[B1] the whole card is one link that starts with its title', () => {
  renderUi(<LinkCard href="/mine/edit?version=1" title="My BSCS-ST" detail="3 courses changed." />);
  const link = screen.getByRole('link', { name: /^My BSCS-ST/ });
  expect(link).toHaveAttribute('href', '/mine/edit?version=1');
  expect(link).toHaveTextContent('3 courses changed.');
});
it('[B2] shows the logo as a picture that says nothing', () => {
  const { container } = renderUi(<LinkCard href="/" title="A" detail="B" />);
  expect(container.querySelectorAll('a svg[aria-hidden="true"]')).toHaveLength(1);
});
