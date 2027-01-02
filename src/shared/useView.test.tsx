import { beforeEach, expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { keepView, useView } from './useView';

function View() {
  const [view, open] = useView();
  return <><output>{view}</output><button type="button" onClick={() => open('checklist')}>List</button><button type="button" onClick={() => open('flowchart')}>Chart</button></>;
}
const shown = () => screen.getByRole('status').textContent;
beforeEach(() => window.history.replaceState(null, '', '/flowchart?program=BSA&id=123#x'));

it('[I1] starts with the flowchart, and the address follows the choice and keeps everything else', async () => {
  const { user } = renderUi(<View />);
  expect(shown()).toBe('flowchart');
  await user.click(screen.getByRole('button', { name: 'List' }));
  expect([shown(), window.location.href.split('/flowchart')[1]]).toEqual(['checklist', '?program=BSA&id=123&view=checklist#x']);
  await user.click(screen.getByRole('button', { name: 'Chart' }));
  expect([shown(), window.location.href.split('/flowchart')[1]]).toEqual(['flowchart', '?program=BSA&id=123#x']);
});
it('[I2] opens the view the address names, and ignores one that does not exist', () => {
  window.history.replaceState(null, '', '/flowchart?view=checklist');
  const { unmount } = renderUi(<View />);
  expect(shown()).toBe('checklist');
  unmount();
  window.history.replaceState(null, '', '/flowchart?view=poster');
  renderUi(<View />);
  expect(shown()).toBe('flowchart');
});
it('[I3] a page that changes its own address keeps the open view', () => {
  expect(keepView('/mine/edit?v=1')).toBe('/mine/edit?v=1');
  window.history.replaceState(null, '', '/flowchart?view=checklist');
  expect(keepView('/mine/edit?v=1')).toBe('/mine/edit?v=1&view=checklist');
});
