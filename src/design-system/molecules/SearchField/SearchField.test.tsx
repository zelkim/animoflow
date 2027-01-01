import { useState } from 'react';
import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { SearchField } from './SearchField';

function Search() {
  const [value, setValue] = useState('');
  return <SearchField label="Find a program" value={value} onChange={setValue} />;
}
const box = () => screen.getByRole('searchbox', { name: 'Find a program' });

it('[B1] the clear button appears only once there is text', async () => {
  const { user } = renderUi(<Search />);
  expect(screen.queryByRole('button', { name: 'Clear search' })).toBe(null);
  await user.type(box(), 'BSA');
  expect(screen.getByRole('button', { name: 'Clear search' })).toBeVisible();
});
it('[B2] clearing empties the box and puts the cursor back in it', async () => {
  const { user } = renderUi(<Search />);
  await user.type(box(), 'BSA');
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(box()).toHaveValue('');
  expect(box()).toHaveFocus();
});
it('[B3] Escape clears the search, and no other key does', async () => {
  const { user } = renderUi(<Search />);
  await user.type(box(), 'BSA{Enter}');
  expect(box()).toHaveValue('BSA');
  await user.keyboard('{Escape}');
  expect(box()).toHaveValue('');
});
