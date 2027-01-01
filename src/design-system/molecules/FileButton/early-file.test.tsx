import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { act } from '@tests/render';
import { FileButton } from './FileButton';

it('[R1] a file chosen before the page is ready is handed over once it is', () => {
  const open = vi.fn();
  const button = <FileButton accept=".json" onFile={open}>Open a file</FileButton>;
  const page = document.body.appendChild(document.createElement('div'));
  page.innerHTML = renderToString(button);
  const file = new File(['{}'], 'mine.json');
  Object.defineProperty(page.querySelector('input'), 'files', { value: [file], configurable: true });
  act(() => void hydrateRoot(page, button));
  expect(open.mock.calls).toEqual([[file]]);
});
