import { expect, it } from 'vitest';
import { againPath, correctionPath, coursePath, coursesPath, draftPath, flowchartPath, LINKS, newBlankPath, newVersionPath, reviewPath, sendPath, sharedPath, versionPath } from './navigation';

const read = (address: string) => {
  const url = new URL(address, 'https://flow.test');
  return [url.pathname, Object.fromEntries(url.searchParams)];
};
const NAME = 'AB-PSM (Fast Track) & more';

it('[B1] the header leads to every page', () => {
  expect(LINKS).toEqual([{ label: 'Programs', href: '/' }, { label: 'Courses', href: '/courses' }, { label: 'My Flowcharts', href: '/mine' }, { label: 'Submit', href: '/submit' }, { label: 'Design', href: '/design' }]);
});
it('[B2] a program with spaces and signs in its name arrives whole', () => {
  const place = { program: NAME, id: '123' };
  expect([flowchartPath(NAME, '123'), newVersionPath(NAME, '123'), correctionPath(NAME, '123')].map(read)).toEqual([['/flowchart', place], ['/mine/edit', place], ['/submit/edit', place]]);
  expect(read(newBlankPath(NAME, '123'))).toEqual(['/mine/edit', { blank: NAME, id: '123' }]);
});
it('[B3] a course keeps the program someone is looking at, if there is one', () => {
  expect([coursePath('A/B&C', { program: NAME, id: '123' }), coursePath('A/B&C'), coursePath('A', null)].map(read)).toEqual([['/course', { code: 'A/B&C', program: NAME, id: '123' }], ['/course', { code: 'A/B&C' }], ['/course', { code: 'A' }]]);
});
it('[B4] a course search is in the address only when there is one', () => {
  expect([coursesPath('a & b'), coursesPath('')].map(read)).toEqual([['/courses', { q: 'a & b' }], ['/courses', {}]]);
});
it('[B5] versions, drafts and submissions are opened by their id', () => {
  expect([versionPath('v'), draftPath('d'), sendPath('d'), againPath('s'), reviewPath('s')].map(read)).toEqual([['/mine/edit', { version: 'v' }], ['/submit/edit', { draft: 'd' }], ['/submit/send', { draft: 'd' }], ['/submit/edit', { again: 's' }], ['/review/one', { id: 's' }]]);
});
it('[B6] a shared flowchart is after the #, where no server sees it', () => {
  const url = new URL(sharedPath('packed'), 'https://flow.test');
  expect([url.pathname, url.search, url.hash]).toEqual(['/mine/shared', '', '#packed']);
});
