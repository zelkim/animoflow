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
it('[B6] nothing on a read-only chart can be moved, focused twice, connected or deleted', () => {
  const { nodes, edges } = toReactFlow(scene, null);
  for (const n of nodes) expect([n.draggable, n.selectable, n.focusable, n.connectable, n.deletable]).toEqual([false, false, false, false, false]);
  for (const e of edges) expect([e.focusable, e.selectable]).toEqual([false, false]);
});
it('[B7] only the first term of each year names the year, and columns start at the top', () => {
  const two = layout(checklist(course('A', '1-3'), course('B', '2-2')));
  const terms = toReactFlow(two, null).nodes.filter((n) => n.type === 'term');
  expect(terms.map((n) => [n.data['startsYear'], n.position])).toEqual(two.columns.map((c, i) => [[true, true, false][i], { x: c.x, y: 0 }]));
});
it('[B8] the box carries printed notes and prerequisites that have no arrow', () => {
  const noted = layout(checklist(course('A', '1-1', { preNotes: 'CGPA of 2.0', pre: ['GONE', 'LOST'] }), course('B', '1-1', { preNotes: 'With consent' }), course('C', '1-1')));
  expect(toReactFlow(noted, null).nodes.filter((n) => n.type === 'course').map((n) => n.data['note'])).toEqual(['CGPA of 2.0; also needs GONE, LOST', 'With consent', '']);
});
it('[B9] the lit arrows are drawn above the dimmed ones', () => {
  const split = layout(checklist(course('A', '1-1'), course('B', '1-2', { pre: ['A'] }), course('C', '1-2'), course('D', '1-3', { pre: ['C'] })));
  expect(toReactFlow(split, 'B@1-2').edges.map((e) => [e.source, e.zIndex])).toEqual([['A@1-1', 1], ['C@1-2', 0]]);
});
it('[B10] choosing a box that is not on this chart dims nothing', () => {
  expect(boxes('NOPE@1-1').some((n) => n.data['dimmed'])).toBe(false);
});
it('[B11] a version adds its colors and notes to the right boxes', () => {
  const marks = { B: { color: 'red' as const, note: 'With Ana' } };
  expect(toReactFlow(scene, null, { marks }).nodes.filter((n) => n.type === 'course').map((n) => [n.id, n.data['color'], n.data['comment']])).toEqual([
    ['A@1-1', null, ''], ['B@1-2', 'red', 'With Ana'], ['C@1-3', null, ''], ['X@1-3', null, ''],
  ]);
});
it('[B12] only an editable chart lets boxes be dragged, and never the terms', () => {
  const { nodes } = toReactFlow(scene, null, { editable: true });
  expect([...new Set(nodes.map((n) => `${n.type} ${n.draggable}`))]).toEqual(['term false', 'course true']);
});
it('[B13] an arrow that goes against the order of terms stands out, until a course is chosen', () => {
  const odd = layout(checklist(course('A', '1-2'), course('B', '1-1', { pre: ['A'] })));
  expect(toReactFlow(odd, null).edges.map((e) => e.data?.['tone'])).toEqual(['odd']);
});
it('[B14] arrows can be drawn between courses only when asked for', () => {
  const can = (connectable: boolean) => [...new Set(toReactFlow(scene, null, { connectable }).nodes.map((n) => `${n.type} ${n.connectable}`))];
  expect([can(true), can(false)]).toEqual([['term false', 'course true'], ['term false', 'course false']]);
});
