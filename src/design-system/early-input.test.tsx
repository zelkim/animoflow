import { useState, type ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, it } from 'vitest';
import { act, fireEvent, renderUi, screen } from '@tests/render';
import { Field } from './molecules/Field';
import { SearchField } from './molecules/SearchField';
import { Select } from './molecules/Select';

// The page arrives as HTML and works before its JavaScript does. What someone does in that gap must count.
type Draw = (value: string, onChange: (value: string) => void) => ReactElement;
function Form({ of, start = '' }: { of: Draw; start?: string }) {
  const [value, setValue] = useState(start);
  return <>{of(value, setValue)}<output>{value}</output></>;
}
const forms: Record<'Field' | 'Field with several lines' | 'SearchField' | 'Select', Draw> = {
  Field: (v, set) => <Field label="Program code" value={v} onChange={set} />,
  'Field with several lines': (v, set) => <Field label="Note" value={v} onChange={set} multiline />,
  SearchField: (v, set) => <SearchField label="Find" value={v} onChange={set} />,
  Select: (v, set) => <Select label="ID number" value={v} onChange={set} options={[{ value: '', label: 'Any' }, { value: 'BSA', label: 'BSA' }]} />,
};
function load(of: Draw, before: (control: HTMLInputElement) => void) {
  const page = document.body.appendChild(document.createElement('div'));
  page.innerHTML = renderToString(<Form of={of} />);
  const control = page.querySelector<HTMLInputElement>('input, textarea, select');
  if (!control) throw new Error('no control');
  before(control);
  act(() => void hydrateRoot(page, <Form of={of} />));
  return { control, known: () => page.querySelector('output')?.textContent };
}
afterEach(() => void document.body.replaceChildren());

it.each(Object.entries(forms))('[R1] text entered into a %s before the page is ready is not lost', (_name, of) => {
  const { control, known } = load(of, (c) => void (c.value = 'BSA'));
  expect([control.value, known()]).toEqual(['BSA', 'BSA']);
});
it('[I1] a field nobody touched stays as it is, and follows typing afterwards', () => {
  const { control, known } = load(forms.Field, () => {});
  expect(known()).toBe('');
  fireEvent.change(control, { target: { value: 'X' } });
  expect(known()).toBe('X');
});
it('[I2] a form that only appears later never changes its value by itself', () => {
  renderUi(<Form of={forms.Select} start="not in the list" />);
  expect(screen.getByRole('status')).toHaveTextContent('not in the list');
});
