import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { Program } from '@/shared/animoapi';
import { allIds, browse, filterPrograms, searchPrograms } from './programs';

const programs = [
  { program: 'BSA', name: 'Bachelor of Science in Accountancy', shortName: 'Accountancy', college: 'RVRCOB', collegeTitle: 'Business (RVRCOB)', batchIds: ['119', '120', '121', '123', '125'] },
  { program: 'BSCS-ST', name: 'Bachelor of Science in Computer Science Major in Software Technology', shortName: 'Computer Science Major in Software Technology', college: 'CCS', collegeTitle: 'Computer Studies (CCS)', batchIds: ['123', '124'] },
  { program: 'AB-PSM (Fast Track)', name: 'Bachelor of Arts in Psychology (Fast Track)', shortName: 'Psychology (Fast Track)', college: 'CLA', collegeTitle: 'Liberal Arts (CLA)', batchIds: ['118'] },
];
const names = (query: string, id = '') => filterPrograms(programs, query, id).flatMap((g) => g.programs.map((p) => p.program));

it('[B1] groups by college, with the college written out', () => {
  expect(filterPrograms(programs, '', '').map((g) => g.title)).toEqual(['Computer Studies (CCS)', 'Liberal Arts (CLA)', 'Business (RVRCOB)']);
});
it('[B2] finds a program from any part of its code, in any case, with or without the dash', () => {
  expect(names('cs-st')).toEqual(['BSCS-ST']);
  expect(names(' bscsst ')).toEqual(['BSCS-ST']);
  expect(names('zzz')).toEqual([]);
});
it('[B3] with an ID number chosen, lists only its programs and opens that ID', () => {
  const groups = filterPrograms(programs, '', '123');
  expect(groups.flatMap((g) => g.programs.map((p) => p.href))).toEqual(['/flowchart?program=BSCS-ST&id=123', '/flowchart?program=BSA&id=123']);
});
it('[B4] with no ID number chosen, opens the newest', () => {
  expect(filterPrograms(programs, 'psm', '')[0]?.programs[0]?.href).toBe('/flowchart?program=AB-PSM%20(Fast%20Track)&id=118');
  expect(filterPrograms(programs, 'bsa', '')[0]?.programs[0]?.href).toBe('/flowchart?program=BSA&id=125');
});
it('[B5] writes ID numbers as ranges, showing the gaps', () => {
  expect(filterPrograms(programs, '', '').flatMap((g) => g.programs.map((p) => p.ids))).toEqual(['ID 123–124', 'ID 118', 'ID 119–121, 123, 125']);
});
it('[B6] offers every ID number any program has, newest first', () => {
  expect(allIds(programs)).toEqual(['125', '124', '123', '121', '120', '119', '118']);
});
it('[B7] finds a program from words of its name, in any order', () => {
  expect(names('software technology')).toEqual(['BSCS-ST']);
  expect(names('technology computer')).toEqual(['BSCS-ST']);
  expect(names('software accountancy')).toEqual([]);
});
it('[B8] lists each program with its short name', () => {
  expect(filterPrograms(programs, 'bsa', '')[0]?.programs[0]).toEqual(expect.objectContaining({ program: 'BSA', name: 'Accountancy' }));
});

const real: Program[] = JSON.parse(readFileSync(new URL('../../../tests/contracts/programs.json', import.meta.url), 'utf8')).items;
const codes = (query: string, id = '') => searchPrograms(real, query, id).map((p) => p.program);

it('[B9] a search puts the exact code first, then codes that start with it, then the rest', () => {
  expect(codes('bscs').slice(0, 4)).toEqual(['BSCS', 'BSCS-CSE', 'BSCS-NIS', 'BSCS-ST']);
  const bsa = codes('bsa');
  expect([bsa[0], bsa.indexOf('CAM-BSA') > 0]).toEqual(['BSA', true]);
  expect(codes('accountancy')[0]).toBe('BSA');
});
it('[B10] a search with an ID number only finds programs that have it', () => {
  expect(codes('bscs', '119')).toEqual(['BSCS-CSE', 'BSCS-NIS', 'BSCS-ST']);
});
it('[B11] browsing groups the double degrees by their first degree, and leaves out no program', () => {
  const colleges = browse(real, '');
  expect(colleges.map((c) => [c.college, c.count, c.single.length, c.combined.length])).toEqual([
    ['BAGCED', 9, 9, 0], ['CCS', 11, 11, 0], ['CLA', 172, 36, 17], ['CLTSOE', 28, 7, 3], ['COS', 21, 21, 0], ['RVRCOB', 11, 11, 0],
  ]);
  const all = colleges.flatMap((c) => [...c.single, ...c.combined.flatMap((x) => x.seconds.map((s) => s.item))].map((i) => i.program));
  expect(all.sort()).toEqual(real.map((p) => p.program).sort());
});
it('[B12] a double degree row names the first degree, and the legend names the second ones', () => {
  const cla = browse(real, '').find((c) => c.college === 'CLA');
  expect(cla?.combined[0]?.first).toBe('Communication Arts');
  expect(cla?.combined[0]?.seconds.map((s) => [s.code, s.item.program]).slice(0, 2)).toEqual([['ADV', 'CAM-ADV'], ['APC', 'CAM-APC']]);
  expect(cla?.legend).toHaveLength(8);
  expect(cla?.legend[0]).toEqual({ code: 'ADV', name: 'Advertising Management' });
});
it('[B13] browsing with an ID number leaves out colleges that have nothing for it', () => {
  expect(browse(programs, '118').map((c) => c.title)).toEqual(['Liberal Arts (CLA)']);
});
it('[B14] the best match comes first even when the alphabet says otherwise', () => {
  const named = (program: string, name = 'Something') => ({ program, name, shortName: name, college: 'CCS', batchIds: ['123'] });
  const list = [named('AAA', 'Mathematics of MT'), named('BMT'), named('MT-Z'), named('MT'), named('MT-A')];
  expect(searchPrograms(list, 'mt', '').map((p) => p.program)).toEqual(['MT', 'MT-A', 'MT-Z', 'BMT', 'AAA']);
});
