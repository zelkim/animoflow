import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { CanvasPage } from './CanvasPage';

it('[B1] the canvas is a named region next to its title and tools', () => {
  renderUi(<CanvasPage title="BSCS-ST" canvasLabel="Flowchart" canvas="boxes" tools="Fit" />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('BSCS-ST');
  expect(screen.getByRole('region', { name: 'Flowchart' })).toHaveTextContent('boxes');
  expect(screen.getByRole('toolbar', { name: 'Flowchart tools' })).toHaveTextContent('Fit');
});
it('[B2] side content sits beside the canvas as its own landmark', () => {
  renderUi(<CanvasPage title="BSA" canvasLabel="Flowchart" canvas="boxes" side="Electives" sideLabel="Options" />);
  expect(screen.getByRole('complementary', { name: 'Options' })).toHaveTextContent('Electives');
});
it('[B3] without tools or side content, neither leaves an empty landmark', () => {
  renderUi(<CanvasPage title="BSA" canvasLabel="Flowchart" canvas="boxes" />);
  expect(screen.queryByRole('toolbar')).toBe(null);
  expect(screen.queryByRole('complementary')).toBe(null);
});
