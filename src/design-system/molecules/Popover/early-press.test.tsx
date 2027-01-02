import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, it } from 'vitest';
import { act, fireEvent, screen } from '@tests/render';
import { Button } from '../../atoms/Button';
import { Popover } from './Popover';

const example = <Popover trigger={<Button>Create</Button>} title="New flowchart">{() => 'Choices'}</Popover>;
afterEach(() => void document.body.replaceChildren());

it('[R1] its button cannot be pressed before the page is ready, and opens it afterwards', () => {
  const page = document.body.appendChild(document.createElement('div'));
  page.innerHTML = renderToString(example);
  expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
  act(() => void hydrateRoot(page, example));
  expect(screen.getByRole('button', { name: 'Create' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  expect(screen.getByRole('dialog', { name: 'New flowchart' })).toBeInTheDocument();
});
