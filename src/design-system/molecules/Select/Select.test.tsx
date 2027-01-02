import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { act, renderUi, screen } from '@tests/render';
import { Select } from './Select';

const options = [{ value: '123', label: 'ID 123' }, { value: '124', label: 'ID 124' }, { value: '', label: 'Any' }];
const box = () => screen.getByRole('combobox', { name: 'ID number' });
function Live({ start = '123', onChange = () => {} }: { start?: string | null; onChange?: (value: string) => void }) {
  const [value, setValue] = useState(start);
  return <Select label="ID number" value={value} placeholder="Choose an ID" options={options} onChange={(v) => { setValue(v); onChange(v); }} />;
}

it('[B1] reports the value of the chosen option', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Live onChange={change} />);
  await user.click(box());
  await user.click(await screen.findByRole('option', { name: 'ID 124' }));
  expect(change).toHaveBeenCalledExactlyOnceWith('124');
  expect(box()).toHaveTextContent('ID 124');
});
it('[B2] with nothing chosen, it asks for a choice that is not itself an option', async () => {
  const { user } = renderUi(<Live start={null} />);
  expect(box()).toHaveTextContent('Choose an ID');
  await user.click(box());
  await screen.findByRole('listbox');
  expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['ID 123', 'ID 124', 'Any']);
});
it('[B3] marks the chosen option with a check, and no other', async () => {
  const { user } = renderUi(<Live start="124" />);
  await user.click(box());
  const chosen = await screen.findByRole('option', { selected: true });
  expect([chosen.textContent, screen.getAllByRole('option').map((o) => o.querySelectorAll('svg').length)]).toEqual(['ID 124', [0, 1, 0]]);
});
it('[B4] an option with an empty value can be chosen, and shows its name', async () => {
  const change = vi.fn();
  const { user } = renderUi(<Live onChange={change} />);
  await user.click(box());
  await user.click(await screen.findByRole('option', { name: 'Any' }));
  expect(change).toHaveBeenCalledExactlyOnceWith('');
  expect(box()).toHaveTextContent('Any');
});
it('[B5] cannot be used before the page is ready, and can afterwards', () => {
  const page = document.body.appendChild(document.createElement('div'));
  page.innerHTML = renderToString(<Live />);
  expect(page.querySelector('button')).toBeDisabled();
  act(() => void hydrateRoot(page, <Live />));
  expect(page.querySelector('button')).toBeEnabled();
  page.remove();
});
it('[B6] a colored option has a dot in the list, and the others have none', async () => {
  const { user } = renderUi(<Select label="ID number" value="124" options={[{ value: '', label: 'Any', quiet: true }, { value: '124', label: 'ID 124', color: 'blue' }]} onChange={() => {}} />);
  await user.click(box());
  await screen.findByRole('listbox');
  expect(screen.getAllByRole('option').map((o) => o.querySelector('[data-dot]')?.getAttribute('data-dot') ?? null)).toEqual([null, 'blue']);
});
it('[B7] a label can be for screen readers only, where a table already says it', () => {
  renderUi(<Select label="Grade for CCPROG1" hideLabel value="123" options={options} onChange={() => {}} />);
  expect(screen.getByRole('combobox', { name: 'Grade for CCPROG1' })).toBeVisible();
  expect(screen.getByText('Grade for CCPROG1')).toHaveAttribute('data-hidden-label');
});
it('[B8] an option with a caveat has a warning sign and says it in words, in the list and once chosen', async () => {
  const caveat = [{ value: '123', label: 'ID 123' }, { value: '124', label: 'ID 124', caveat: 'borrowed from ID 123' }];
  const { user, container } = renderUi(<Select label="ID number" value="124" options={caveat} onChange={() => {}} />);
  expect(screen.getByRole('combobox')).toHaveTextContent('ID 124, borrowed from ID 123');
  expect(container.querySelectorAll('[data-caveat] svg')).toHaveLength(1);
  await user.click(screen.getByRole('combobox'));
  expect((await screen.findAllByRole('option')).map((o) => [o.textContent, o.querySelectorAll('[data-caveat] svg').length])).toEqual([['ID 123', 0], ['ID 124, borrowed from ID 123', 1]]);
});
