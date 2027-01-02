import { useState } from 'react';
import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Tabs } from './Tabs';

function Example() {
  const [value, setValue] = useState('chart');
  return (
    <Tabs label="View" value={value} onChange={setValue} options={[{ value: 'chart', label: 'Flowchart' }, { value: 'list', label: 'Checklist' }]}>
      {({ list, panel }) => <>{list}{panel(<p>{value === 'chart' ? 'Boxes' : 'Rows'}</p>)}</>}
    </Tabs>
  );
}
const tab = (name: string) => screen.getByRole('tab', { name });

it('[B1] marks the chosen tab, and its content is named after it', () => {
  renderUi(<Example />);
  expect(screen.getByRole('tablist', { name: 'View' })).toBeVisible();
  expect([tab('Flowchart').getAttribute('aria-selected'), tab('Checklist').getAttribute('aria-selected')]).toEqual(['true', 'false']);
  expect(screen.getByRole('tabpanel', { name: 'Flowchart' })).toHaveTextContent('Boxes');
});
it('[B2] a click or an arrow key and Enter switch to the other tab', async () => {
  const { user } = renderUi(<Example />);
  await user.click(tab('Checklist'));
  expect(screen.getByRole('tabpanel', { name: 'Checklist' })).toHaveTextContent('Rows');
  await user.keyboard('{ArrowLeft}{Enter}');
  expect(screen.getByRole('tabpanel', { name: 'Flowchart' })).toHaveTextContent('Boxes');
});
