import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Field, type FieldProps } from './Field';

const ERROR = 'Use 7 characters, like CCPROG1';
function CodeField(props: Partial<FieldProps>) {
  const [value, setValue] = useState('');
  return <Field label="Course code" value={value} onChange={setValue} validate={(v) => (v.length === 7 ? null : ERROR)} {...props} />;
}
const input = () => screen.getByRole('textbox', { name: 'Course code' });

it('[B1] shows no error while a person types for the first time', async () => {
  const { user } = renderUi(<CodeField />);
  await user.type(input(), 'CCP');
  expect(screen.queryByText(ERROR)).toBe(null);
  expect(input()).toHaveAttribute('aria-invalid', 'false');
});
it('[B2] shows the error, tied to the input, when they leave the field', async () => {
  const { user } = renderUi(<CodeField />);
  await user.type(input(), 'CCP');
  await user.tab();
  expect(input()).toHaveAccessibleDescription(ERROR);
  expect(input()).toHaveAttribute('aria-invalid', 'true');
});
it('[B3] clears the error on the keystroke that fixes it', async () => {
  const { user } = renderUi(<CodeField />);
  await user.type(input(), 'CCPROG');
  await user.tab();
  await user.type(input(), '1');
  expect(screen.queryByText(ERROR)).toBe(null);
});
it('[B4] keeps the error while it is still wrong', async () => {
  const { user } = renderUi(<CodeField />);
  await user.type(input(), 'CC');
  await user.tab();
  await user.type(input(), 'P');
  expect(screen.getByText(ERROR)).toBeVisible();
});
it('[B5] leaving an untouched field shows no error', async () => {
  const { user } = renderUi(<CodeField />);
  await user.click(input());
  await user.tab();
  expect(screen.queryByText(ERROR)).toBe(null);
});
it('[B6] a refused save shows its reason and keeps what was typed', async () => {
  const { user } = renderUi(<CodeField serverError="CCPROG1 is already in this term" />);
  await user.type(input(), 'CCPROG1');
  expect(input()).toHaveValue('CCPROG1');
  expect(input()).toHaveAccessibleDescription('CCPROG1 is already in this term');
});
it('[B7] the error has an icon, so color is not the only sign', () => {
  const { container } = renderUi(<CodeField serverError="Taken" />);
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});
it('[B8] a hint describes the input until an error replaces it', async () => {
  const { user } = renderUi(<CodeField hint="As printed on the checklist" />);
  expect(input()).toHaveAccessibleDescription('As printed on the checklist');
  await user.type(input(), 'C');
  await user.tab();
  expect(input()).toHaveAccessibleDescription(ERROR);
});
it('[B9] a field for longer text says how much room is left', async () => {
  const { user } = renderUi(<CodeField multiline maxLength={10} validate={() => null} />);
  await user.type(input(), 'Hi');
  expect(input().tagName).toBe('TEXTAREA');
  expect(input()).toHaveAccessibleDescription('2 of 10 characters');
});
it('[B10] a field that commits reports the text on Enter and on leaving, but not while it is wrong', async () => {
  const commit = vi.fn();
  const { user } = renderUi(<CodeField validate={(v) => (v === 'BAD' ? 'Not this' : null)} onCommit={commit} />);
  await user.type(input(), 'OK{Enter}');
  await user.tab();
  expect(commit.mock.calls).toEqual([['OK']]);
  await user.clear(input());
  await user.type(input(), 'BAD');
  await user.tab();
  expect(commit).toHaveBeenCalledTimes(1);
  expect(input()).toHaveAccessibleDescription('Not this');
});
