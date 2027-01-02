import { expect, it, vi } from 'vitest';
import { act, fireEvent, renderUi, screen } from '@tests/render';
import { useSaved, useUndoKey } from './useSaved';

interface Text { id: string; updatedAt: string; text: string }
const START: Text = { id: 'a', updatedAt: '', text: '' };
/** An editor of one text. Typing has a label, the button has none. */
function draw({ start = START, save = vi.fn((_: Text) => true), other = null as Text | null } = {}) {
  const onFirstSave = vi.fn();
  function Editor() {
    const { value, saved, change, undo, canUndo } = useSaved(start, { key: (id) => `text:${id}`, save, read: () => other, onFirstSave });
    useUndoKey(undo);
    return (
      <>
        <p role="status">{`${value.text}|${saved}|${canUndo}`}</p>
        <input aria-label="Text" value={value.text} onChange={(e) => change((v) => ({ ...v, text: e.target.value }), 'text')} />
        <input type="radio" aria-label="Choice" />
        <button onClick={() => change((v) => ({ ...v, text: `${v.text}!` }))}>Add</button>
        <button onClick={undo}>Undo</button>
      </>
    );
  }
  return { save, onFirstSave, ...renderUi(<Editor />) };
}
const shown = () => screen.getByRole('status').textContent;
const press = (name: string) => screen.getByRole('button', { name });

it('[B1] every change is stored at once, and the first save is announced once', async () => {
  const { user, save, onFirstSave } = draw();
  expect(shown()).toBe('|unchanged|false');
  await user.click(press('Add'));
  await user.click(press('Add'));
  expect([shown(), save.mock.calls.map(([v]) => v.text), onFirstSave.mock.calls.length]).toEqual(['!!|saved|true', ['!', '!!'], 1]);
});
it('[B2] something stored before starts as saved, and is not announced as new', async () => {
  const { user, onFirstSave } = draw({ start: { ...START, updatedAt: '2027-01-01' } });
  expect(shown()).toBe('|saved|false');
  await user.click(press('Add'));
  expect(onFirstSave).not.toHaveBeenCalled();
});
it('[B3] a refused save says so, keeps the change, and is announced once it does go through', async () => {
  const save = vi.fn((_: Text) => true).mockReturnValueOnce(false);
  const { user, onFirstSave } = draw({ save });
  await user.click(press('Add'));
  expect([shown(), onFirstSave.mock.calls.length]).toEqual(['!|failed|true', 0]);
  await user.click(press('Add'));
  expect([shown(), onFirstSave.mock.calls.length]).toEqual(['!!|saved|true', 1]);
});
it('[B4] letters typed in a row are undone together, other changes one by one', async () => {
  const { user } = draw();
  await user.type(screen.getByLabelText('Text'), 'abc');
  await user.click(press('Add'));
  await user.click(press('Add'));
  const seen = [shown()];
  for (let i = 0; i < 4; i++) {
    await user.click(press('Undo'));
    seen.push(shown());
  }
  expect(seen).toEqual(['abc!!|saved|true', 'abc!|saved|true', 'abc|saved|true', '|saved|false', '|saved|false']);
});
it('[B5] typing after an undo can be undone again', async () => {
  const { user } = draw();
  await user.type(screen.getByLabelText('Text'), 'a');
  await user.click(press('Undo'));
  await user.type(screen.getByLabelText('Text'), 'b');
  expect(shown()).toBe('b|saved|true');
});
it('[B6] a change in another tab is taken over, and only for the same thing', () => {
  draw({ other: { ...START, text: 'from the other tab' } });
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'text:b' })));
  expect(shown()).toBe('|unchanged|false');
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'text:a' })));
  expect(shown()).toBe('from the other tab|saved|false');
});
it('[B7] Ctrl+Z and Cmd+Z undo, but not while typing, with Shift, or another key', async () => {
  const { user } = draw();
  for (let i = 0; i < 3; i++) await user.click(press('Add'));
  fireEvent.keyDown(screen.getByLabelText('Text'), { key: 'z', ctrlKey: true });
  for (const keys of [{ key: 'z' }, { key: 'y', ctrlKey: true }, { key: 'z', ctrlKey: true, shiftKey: true }]) fireEvent.keyDown(document.body, keys);
  expect(shown()).toBe('!!!|saved|true');
  fireEvent.keyDown(document.body, { key: 'Z', ctrlKey: true });
  fireEvent.keyDown(screen.getByLabelText('Choice'), { key: 'z', metaKey: true });
  expect(shown()).toBe('!|saved|true');
});
