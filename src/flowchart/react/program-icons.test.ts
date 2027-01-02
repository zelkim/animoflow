import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { collegeIcon, iconOf } from './program-icons';

const programs: { program: string; name: string }[] = JSON.parse(readFileSync(new URL('../../../tests/contracts/programs.json', import.meta.url), 'utf8')).items;

it('[B1] gives a program the icon of its subject', () => {
  expect(['BSA', 'BSCS-ST', 'LGL', 'BSE-MAT', 'AB-HIM'].map(iconOf)).toEqual(['calculator', 'code', 'scale', 'sigma', 'scroll-text']);
});
it('[B2] a Fast Track and a double degree share the icon of the first degree', () => {
  expect(['AB-PSM', 'AB-PSM (Fast Track)', 'PSM-BSA', 'PSM-MKT', 'BS-PSYC (BSPSYCS)'].map(iconOf)).toEqual(Array(5).fill('brain'));
});
it('[B3] studies of a country all share the globe', () => {
  expect(['AB-ISA', 'AB-ISC', 'AB-ISE', 'AB-ISJ', 'ISJ-ADV'].map(iconOf)).toEqual(Array(5).fill('globe'));
});
it('[B4] a program nobody chose an icon for gets a graduation cap', () => {
  expect(['BSNEW', 'NEW-BSA', ''].map(iconOf)).toEqual(Array(3).fill('graduation-cap'));
});
it('[B5] every program animoAPI has today is covered', () => {
  expect(programs.filter((p) => String(iconOf(p.program)) === 'graduation-cap').map((p) => p.program)).toEqual([]);
});
it('[B6] each of the eight colleges has an icon of its own, and an unknown one a graduation cap', () => {
  const icons = ['BAGCED', 'CCS', 'CLA', 'COL', 'COS', 'GCOE', 'RVRCOB', 'CLTSOE'].map(collegeIcon);
  expect(icons).toEqual(['school', 'monitor', 'library', 'gavel', 'microscope', 'wrench', 'building-2', 'trending-up']);
  expect(collegeIcon('NEW')).toBe('graduation-cap');
});
