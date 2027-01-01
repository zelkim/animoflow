import { expect, it } from 'vitest';
import { allIds, filterPrograms } from './filter';

const programs = [
  { program: 'BSA', name: 'Bachelor of Science in Accountancy', shortName: 'Accountancy', college: 'RVRCOB', batchIds: ['119', '120', '121', '123', '125'] },
  { program: 'BSCS-ST', name: 'Bachelor of Science in Computer Science Major in Software Technology', shortName: 'Computer Science Major in Software Technology', college: 'CCS', batchIds: ['123', '124'] },
  { program: 'AB-PSM (Fast Track)', name: 'Bachelor of Arts in Psychology (Fast Track)', shortName: 'Psychology (Fast Track)', college: 'CLA', batchIds: ['118'] },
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
