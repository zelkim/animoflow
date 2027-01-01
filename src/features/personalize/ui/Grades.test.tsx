import { expect, it } from 'vitest';
import { layout } from '@/flowchart/engine';
import { checklist, course } from '@tests/course';
import { newVersion, withChange } from '../model/version';
import { gradeColumn } from './Grades';

const scene = layout(checklist(course('A', '1-1', { units: 3 }), course('B', '1-1', { units: 3 })));

it('[B1] hands grades to a printed page the way they read on screen', () => {
  const version = withChange(withChange(newVersion('TEST', '123'), 'A', { grade: '3.5' }), 'B', { grade: 'IP' });
  expect(gradeColumn(scene, version, () => {})?.paper).toEqual({ courses: { A: '3.5', B: 'Taking now' }, terms: { '1-1': '3.500' }, summary: '3 of 6 units passed, GPA 3.500' });
});
it('[B2] leaves out a GPA that does not exist', () => {
  expect(gradeColumn(scene, withChange(newVersion('TEST', '123'), 'A', { grade: 'P' }))?.paper?.summary).toBe('3 of 6 units passed');
});
it('[I1] has nothing to print while there are no grades', () => {
  const column = gradeColumn(scene, newVersion('TEST', '123'), () => {});
  expect([column?.title, column?.paper]).toEqual(['Grade', undefined]);
});
