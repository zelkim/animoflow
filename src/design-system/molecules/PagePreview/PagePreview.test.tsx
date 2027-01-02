import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { PagePreview } from './PagePreview';

const page = (draw = vi.fn()) => ({ width: 1008, height: 612, draw });

it('[B1] shows every page as a picture that says which page it is', () => {
  const pages = [page(), page()];
  renderUi(<PagePreview pages={pages} />);
  expect(screen.getAllByRole('img').map((p) => p.getAttribute('aria-label'))).toEqual(['Page 1 of 2', 'Page 2 of 2']);
  expect(pages.map((p) => p.draw.mock.calls.length)).toEqual([1, 1]);
});
it('[B2] hands over a canvas in the shape of the page, sharp enough for dense screens', () => {
  const draw = vi.fn<(canvas: HTMLCanvasElement) => void>();
  renderUi(<PagePreview pages={[page(draw)]} />);
  const canvas = draw.mock.calls[0]?.[0];
  expect([canvas?.width, canvas?.height]).toEqual([2016, 1224]);
});
it('[B3] draws again when the page changes', () => {
  const [first, second] = [vi.fn(), vi.fn()];
  const { rerender } = renderUi(<PagePreview pages={[page(first)]} />);
  rerender(<PagePreview pages={[page(second)]} />);
  expect([first.mock.calls.length, second.mock.calls.length]).toEqual([1, 1]);
});
