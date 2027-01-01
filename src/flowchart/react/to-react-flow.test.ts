import { expect, it } from 'vitest';
import { layout } from '../engine';
import { checklist, course } from '@tests/course';
import { toReactFlow } from './to-react-flow';

const scene = layout(checklist(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }), course('C', '1-3', { softPre: ['B'] }), course('X', '1-3')));
const boxes = (selected: string | null) => toReactFlow(scene, selected).nodes.filter((n) => n.type === 'course');

it('[B1] every box becomes a node exactly where the engine put it', () => {
  expect(boxes(null).map((n) => [n.id, n.position])).toEqual(scene.boxes.map((b) => [b.id, { x: b.x, y: b.y }]));
});
it('[B2] every term becomes a column behind the boxes, as tall as the chart', () => {
  const columns = toReactFlow(scene, null).nodes.filter((n) => n.type === 'term');
  expect(columns.map((n) => [n.width, n.height, (n.zIndex ?? 0) < 0])).toEqual(scene.columns.map((c) => [c.width, scene.height, true]));
});
it('[B3] every arrow keeps its route and says if it is soft', () => {
  const { edges } = toReactFlow(scene, null);
  expect(edges.map((e) => [e.source, e.target, e.data?.['soft'], e.data?.['path']])).toEqual([
    ['A@1-1', 'B@1-2', false, `M${scene.lines[0]?.points.map((p) => `${p.x} ${p.y}`).join('L')}`],
    ['B@1-2', 'C@1-3', true, `M${scene.lines[1]?.points.map((p) => `${p.x} ${p.y}`).join('L')}`],
  ]);
});
it('[B4] choosing a course dims everything that is not before or after it', () => {
  expect(boxes('B@1-2').map((n) => [n.id, n.data['dimmed'], n.data['selected']])).toEqual([
    ['A@1-1', false, false], ['B@1-2', false, true], ['C@1-3', false, false], ['X@1-3', true, false],
  ]);
  expect(toReactFlow(scene, 'X@1-3').edges.map((e) => e.data?.['tone'])).toEqual(['dimmed', 'dimmed']);
  expect(toReactFlow(scene, 'B@1-2').edges.map((e) => e.data?.['tone'])).toEqual(['strong', 'strong']);
});
it('[B5] with nothing chosen, nothing is dimmed', () => {
  expect(boxes(null).some((n) => n.data['dimmed'])).toBe(false);
});
